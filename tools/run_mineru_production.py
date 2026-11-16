#!/usr/bin/env python3
"""Run a guarded, single-PDF MinerU conversion into a new output directory."""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import signal
import shutil
import subprocess
import time
import zipfile
from datetime import datetime, timezone
from pathlib import Path

from config import configured_path, load_config


def digest(path: Path) -> str:
    hasher = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            hasher.update(chunk)
    return hasher.hexdigest()


def timestamp() -> str:
    return datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds")


def extract_zip_safely(archive: Path, destination: Path) -> list[Path]:
    """Extract a MinerU ZIP without allowing entries to escape destination."""
    extracted: list[Path] = []
    destination.mkdir(parents=True, exist_ok=False)
    root = destination.resolve()
    with zipfile.ZipFile(archive) as bundle:
        for member in bundle.infolist():
            target = (destination / member.filename).resolve()
            if target != root and root not in target.parents:
                raise ValueError(f"unsafe ZIP member path: {member.filename}")
            bundle.extract(member, destination)
            if member.is_dir():
                continue
            extracted.append(target)
    return extracted


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, required=True, help="source PDF (read only)")
    parser.add_argument("--output", type=Path, help="new output/run directory; defaults to a unique folder under configured archive_root")
    parser.add_argument("--mineru", type=Path, help="MinerU executable; overrides config and MINERU_EXECUTABLE")
    parser.add_argument("--config", type=Path)
    parser.add_argument("--method", choices=("auto", "txt", "ocr"), default="auto")
    parser.add_argument("--tier", choices=("basic", "standard", "advanced"), default="standard")
    parser.add_argument("--timeout", type=int, default=3600, help="hard timeout in seconds (default: 3600)")
    args = parser.parse_args()
    source = args.input.expanduser().resolve()
    settings = load_config(args.config)
    archive_root = configured_path("archive_root", settings)
    if args.output:
        output = args.output.expanduser().resolve()
    elif archive_root:
        output = archive_root / f"{args.input.stem}-{time.strftime('%Y%m%d-%H%M%S')}"
    else:
        parser.error("pass --output or configure paths.archive_root / RESEARCHVAULT_ARCHIVE_ROOT")
    executable = args.mineru.expanduser().resolve() if args.mineru else configured_path("mineru_executable", settings)
    if not source.is_file() or source.suffix.lower() != ".pdf":
        parser.error(f"input must be an existing PDF: {source}")
    if executable is None or not executable.is_file():
        parser.error("MinerU executable not found; set --mineru, MINERU_EXECUTABLE or paths.mineru_executable")
    if output.exists():
        parser.error(f"output already exists; refusing to overwrite: {output}")
    if args.timeout <= 0:
        parser.error("--timeout must be positive")

    output.mkdir(parents=True)
    input_dir, raw_dir = output / "input", output / "raw"
    input_dir.mkdir()
    raw_dir.mkdir()
    work_pdf = input_dir / "input.pdf"
    shutil.copyfile(source, work_pdf)
    source_hash, working_hash = digest(source), digest(work_pdf)
    if source_hash != working_hash:
        parser.error("read-only source and working copy SHA-256 differ")
    try:
        version_output = subprocess.run(
            [str(executable), "version", "--json"],
            capture_output=True,
            check=True,
            text=True,
            timeout=30,
        ).stdout.strip()
    except (OSError, subprocess.SubprocessError):
        version_output = "unknown"
    archive = raw_dir / "mineru-output.zip"
    extracted_dir = raw_dir / "extracted"
    command = [
        str(executable),
        "parse",
        str(work_pdf),
        "--pages",
        "all",
        "--format",
        "zip",
        "--tier",
        args.tier,
        "--ocr-mode",
        args.method,
        "--output",
        str(archive),
    ]
    status = {
        "started_at": timestamp(),
        "source_pdf": str(source),
        "working_pdf": str(work_pdf),
        "source_read_only": True,
        "sha256": source_hash,
        "mineru_version": version_output,
        "tier": args.tier,
        "command": command,
        "returncode": None,
        "final_status": "RUNNING",
    }
    status_path = output / "production-status.json"
    status_path.write_text(json.dumps(status, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    timed_out = False
    with (output / "mineru.stdout.log").open("w", encoding="utf-8") as stdout, (output / "mineru.stderr.log").open("w", encoding="utf-8") as stderr:
        process_options = {"creationflags": getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 0)} if os.name == "nt" else {"start_new_session": True}
        process = subprocess.Popen(command, stdout=stdout, stderr=stderr, **process_options)
        try:
            return_code = process.wait(timeout=args.timeout)
        except subprocess.TimeoutExpired:
            timed_out = True
            if os.name == "nt":
                subprocess.run(["taskkill", "/PID", str(process.pid), "/T", "/F"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=False)
            else:
                try:
                    os.killpg(process.pid, signal.SIGKILL)
                except ProcessLookupError:
                    pass
            process.wait()
            return_code = 124
    extraction_error = None
    extracted: list[Path] = []
    if return_code == 0 and archive.is_file() and not extracted_dir.exists():
        try:
            extracted = extract_zip_safely(archive, extracted_dir)
        except (OSError, ValueError, zipfile.BadZipFile) as exc:
            extraction_error = str(exc)
    markdown = [p for p in extracted if p.suffix.lower() == ".md" and p.stat().st_size]
    images = [p for p in extracted if p.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"} and p.stat().st_size]
    clean = return_code == 0 and bool(markdown) and extraction_error is None
    status.update({
        "finished_at": timestamp(),
        "returncode": return_code,
        "archive": str(archive) if archive.exists() else None,
        "extracted_dir": str(extracted_dir) if extracted_dir.exists() else None,
        "extraction_error": extraction_error,
        "output_markdown_files": len(markdown),
        "output_image_files": len(images),
        "final_status": "MINERU_TIMEOUT" if timed_out else "MINERU_COMPLETED_CLEAN" if clean else "MINERU_FAILED",
    })
    status_path.write_text(json.dumps(status, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"output": str(output), "status": status["final_status"], "markdown_files": len(markdown)}, ensure_ascii=False))
    return 0 if status["final_status"] == "MINERU_COMPLETED_CLEAN" else 2


if __name__ == "__main__":
    raise SystemExit(main())
