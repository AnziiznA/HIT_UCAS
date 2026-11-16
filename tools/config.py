"""Shared, dependency-free configuration for the ResearchVault tools."""
from __future__ import annotations

import os
import tomllib
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
ENV_KEYS = {
    "vault_root": "RESEARCHVAULT_ROOT",
    "zotero_data_dir": "ZOTERO_DATA_DIR",
    "mineru_executable": "MINERU_EXECUTABLE",
    "archive_root": "RESEARCHVAULT_ARCHIVE_ROOT",
}
DEFAULT_LAYOUT = {
    "knowledge": "知识库",
    "notes": "精读笔记",
    "fulltext": "全文",
    "templates": "模板",
}


def resolve_config_path(config_path: Path | None = None) -> Path:
    return config_path or Path(os.environ.get("RESEARCHVAULT_CONFIG", REPO_ROOT / "config.toml"))


def _read_section(path: Path, section: str) -> dict[str, str]:
    if not path.is_file():
        return {}
    with path.open("rb") as stream:
        raw = tomllib.load(stream)
    return {key: str(value) for key, value in raw.get(section, {}).items() if value}


def load_config(config_path: Path | None = None) -> dict[str, str]:
    values = _read_section(resolve_config_path(config_path), "paths")
    for key, env_name in ENV_KEYS.items():
        if os.environ.get(env_name):
            values[key] = os.environ[env_name]
    return values


def load_layout(config_path: Path | None = None) -> dict[str, str]:
    layout = dict(DEFAULT_LAYOUT)
    layout.update(_read_section(resolve_config_path(config_path), "layout"))
    return layout


def load_layout_for_vault(vault: Path) -> dict[str, str]:
    """Read [layout] from <vault>/config.toml, falling back to the local defaults."""
    layout = dict(DEFAULT_LAYOUT)
    layout.update(_read_section(vault / "config.toml", "layout"))
    return layout


def configured_path(key: str, config: dict[str, str]) -> Path | None:
    value = config.get(key)
    if not value:
        return None
    return Path(value).expanduser().resolve()
