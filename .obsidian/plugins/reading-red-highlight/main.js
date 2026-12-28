const { Plugin, MarkdownView, Notice } = require("obsidian");

const OPEN_TAG = '<span class="hl-red">';
const CLOSE_TAG = "</span>";

function toElement(node) {
  if (!node) return null;
  return node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement || null;
}

function stripMdForCtx(s) {
  return s
    .replace(/<[^>]+>/g, "")
    .replace(/\*\*|\*|__|`|^\s*>\s?/gm, "")
    .replace(/\s+/g, " ");
}

function overlapSuffix(a, b) {
  const max = Math.min(a.length, b.length);
  let n = 0;
  while (n < max && a[a.length - 1 - n] === b[b.length - 1 - n]) n++;
  return n;
}

function overlapPrefix(a, b) {
  const max = Math.min(a.length, b.length);
  let n = 0;
  while (n < max && a[n] === b[n]) n++;
  return n;
}

function findAllOccurrences(str, needle, filterFn) {
  const results = [];
  if (!needle) return results;
  let from = 0;
  while (from <= str.length - needle.length) {
    const idx = str.indexOf(needle, from);
    if (idx === -1) break;
    const end = idx + needle.length;
    if (!filterFn || filterFn(idx, end)) {
      results.push({ start: idx, end });
    }
    from = idx + 1;
  }
  return results;
}

function isInsideForbiddenSyntax(str, start, end) {
  const lineStart = str.lastIndexOf("\n", start - 1) + 1;
  let lineEnd = str.indexOf("\n", end);
  if (lineEnd === -1) lineEnd = str.length;
  const beforeOnLine = str.slice(lineStart, start);

  // Inside HTML tag <...>
  const lastLt = beforeOnLine.lastIndexOf("<");
  const lastGt = beforeOnLine.lastIndexOf(">");
  if (lastLt > lastGt) return true;

  // Inside inline code `...`
  let ticks = 0;
  for (let i = 0; i < beforeOnLine.length; i++) {
    if (beforeOnLine[i] === "`" && beforeOnLine[i - 1] !== "\\") ticks++;
  }
  if (ticks % 2 === 1) return true;

  // Inside inline math $...$
  let dollars = 0;
  for (let i = 0; i < beforeOnLine.length; i++) {
    if (beforeOnLine[i] === "$" && beforeOnLine[i - 1] !== "\\") dollars++;
  }
  if (dollars % 2 === 1) return true;

  // Inside wikilink target [[target|alias]]
  const lastOpenLink = beforeOnLine.lastIndexOf("[[");
  const lastCloseLink = beforeOnLine.lastIndexOf("]]");
  if (lastOpenLink > lastCloseLink) {
    const absOpen = lineStart + lastOpenLink + 2;
    const afterOpen = str.slice(absOpen, lineEnd);
    const closePos = afterOpen.indexOf("]]");
    const linkInner = closePos === -1 ? afterOpen : afterOpen.slice(0, closePos);
    const pipeIdx = linkInner.indexOf("|");
    const relStart = start - absOpen;
    if (pipeIdx === -1 || relStart <= pipeIdx) return true;
  }

  return false;
}

function isInsideOpenRedSpan(str, start) {
  const lineStart = str.lastIndexOf("\n", start - 1) + 1;
  const beforeOnLine = str.slice(lineStart, start);
  const lastOpen = beforeOnLine.lastIndexOf(OPEN_TAG);
  const lastClose = beforeOnLine.lastIndexOf(CLOSE_TAG);
  return lastOpen > lastClose;
}

function pickBestMatch(sectionRaw, candidates, domBefore, domAfter) {
  if (candidates.length === 0) return null;
  if (candidates.length === 1) return candidates[0];

  let best = null;
  let bestScore = -1;
  let tie = false;

  for (const cand of candidates) {
    const rawBefore = stripMdForCtx(sectionRaw.slice(Math.max(0, cand.start - 80), cand.start));
    const rawAfter = stripMdForCtx(sectionRaw.slice(cand.end, Math.min(sectionRaw.length, cand.end + 80)));
    const score = overlapSuffix(rawBefore, domBefore) + overlapPrefix(rawAfter, domAfter);

    if (score > bestScore) {
      bestScore = score;
      best = cand;
      tie = false;
    } else if (score === bestScore) {
      tie = true;
    }
  }

  if (bestScore <= 0 || tie) return { ambiguous: true };
  return best;
}

function getRangeContext(blockEl, range) {
  if (!blockEl || !blockEl.contains(range.startContainer) || !blockEl.contains(range.endContainer)) {
    return { before: "", after: "" };
  }
  const beforeRange = document.createRange();
  beforeRange.selectNodeContents(blockEl);
  beforeRange.setEnd(range.startContainer, range.startOffset);

  const afterRange = document.createRange();
  afterRange.selectNodeContents(blockEl);
  afterRange.setStart(range.endContainer, range.endOffset);

  return {
    before: beforeRange.toString().replace(/\s+/g, " ").slice(-32),
    after: afterRange.toString().replace(/\s+/g, " ").slice(0, 32),
  };
}

class ReadingRedHighlightPlugin extends Plugin {
  onload() {
    this.addCommand({
      id: "toggle-red-highlight",
      name: "切换阅读标红 (#CC4213)",
      hotkeys: [{ modifiers: ["Ctrl"], key: "q" }],
      callback: () => this.toggleHighlight(),
    });
  }

  async toggleHighlight() {
    const view = this.app.workspace.getActiveViewOfType(MarkdownView);
    if (!view || !view.file) return;

    const mode = view.getMode();
    if (mode === "source") {
      this.toggleInEditor(view.editor);
    } else if (mode === "preview") {
      await this.toggleInReadingView(view);
    }
  }

  toggleInEditor(editor) {
    const selected = editor.getSelection();
    if (!selected || !selected.trim()) {
      new Notice("请先选中要标红的文字");
      return;
    }

    if (selected.startsWith(OPEN_TAG) && selected.endsWith(CLOSE_TAG)) {
      const inner = selected.slice(OPEN_TAG.length, selected.length - CLOSE_TAG.length);
      if (!inner.includes(OPEN_TAG) && !inner.includes(CLOSE_TAG)) {
        editor.replaceSelection(inner);
        return;
      }
    }

    const from = editor.getCursor("from");
    const to = editor.getCursor("to");
    if (from.ch >= OPEN_TAG.length) {
      const beforeFrom = { line: from.line, ch: from.ch - OPEN_TAG.length };
      const afterTo = { line: to.line, ch: to.ch + CLOSE_TAG.length };
      const prefix = editor.getRange(beforeFrom, from);
      const suffix = editor.getRange(to, afterTo);
      if (prefix === OPEN_TAG && suffix === CLOSE_TAG) {
        editor.replaceRange(selected, beforeFrom, afterTo);
        return;
      }
    }

    editor.replaceSelection(`${OPEN_TAG}${selected}${CLOSE_TAG}`);
  }

  async toggleInReadingView(view) {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
      new Notice("请先选中要标红的文字");
      return;
    }

    const range = sel.getRangeAt(0);
    const previewContainer = view.previewMode?.containerEl;
    if (!previewContainer || !previewContainer.contains(range.commonAncestorContainer)) {
      new Notice("请先在当前阅读视图中选中文字");
      return;
    }

    const selectedText = sel.toString();
    if (!selectedText || !selectedText.trim()) {
      new Notice("请先选中要标红的文字");
      return;
    }

    if (/\r|\n/.test(selectedText)) {
      new Notice("阅读视图仅支持单段内标红，跨段请按 Cmd+E 切到编辑视图后按 Ctrl+Q");
      return;
    }

    const startEl = toElement(range.startContainer);
    const endEl = toElement(range.endContainer);
    const mathSel = ".math, mjx-container, .MathJax";
    if (
      startEl?.closest(mathSel) ||
      endEl?.closest(mathSel) ||
      range.cloneContents().querySelector(mathSel)
    ) {
      new Notice("选中内容包含公式，请按 Cmd+E 切到编辑视图后按 Ctrl+Q 标红");
      return;
    }

    const file = view.file;
    const content = await this.app.vault.cachedRead(file);
    const sections = view.previewMode?.renderer?.sections || [];
    const sec = sections.find((s) => s.el && s.el.contains(range.commonAncestorContainer));

    let secStart = sec?.start?.offset ?? 0;
    let secEnd = sec?.end?.offset ?? content.length;
    secStart = Math.max(0, Math.min(secStart, content.length));
    secEnd = Math.max(0, Math.min(secEnd, content.length));
    if (secStart >= secEnd) {
      secStart = 0;
      secEnd = content.length;
    }
    const sectionRaw = content.slice(secStart, secEnd);

    const blockEl =
      startEl?.closest("p, li, td, th, h1, h2, h3, h4, h5, h6, .callout-title-inner") ||
      sec?.el ||
      previewContainer;

    const startHl = startEl?.closest("span.hl-red");
    const endHl = endEl?.closest("span.hl-red");

    // Case A: Toggle OFF when selection is inside an existing <span class="hl-red">
    if (startHl && startHl === endHl) {
      const fullSpanText = startHl.textContent || "";
      const needle = `${OPEN_TAG}${fullSpanText}${CLOSE_TAG}`;
      const hlRange = document.createRange();
      hlRange.selectNode(startHl);
      const { before: hlBefore, after: hlAfter } = getRangeContext(blockEl, hlRange);

      const candidates = findAllOccurrences(sectionRaw, needle);
      const match = pickBestMatch(sectionRaw, candidates, hlBefore, hlAfter);
      if (!match) {
        new Notice("未在源码中定位到该标红片段，请按 Cmd+E 在编辑视图中取消");
        return;
      }
      if (match.ambiguous) {
        new Notice("当前段落存在多处相同标红无法唯一区分，请按 Cmd+E 在编辑视图中取消");
        return;
      }

      const preRange = document.createRange();
      preRange.selectNodeContents(startHl);
      preRange.setEnd(range.startContainer, range.startOffset);
      const innerOffset = preRange.toString().length;
      if (fullSpanText.slice(innerOffset, innerOffset + selectedText.length) !== selectedText) {
        new Notice("无法精确对齐标红范围，请按 Cmd+E 在编辑视图中取消");
        return;
      }

      const beforePart = fullSpanText.slice(0, innerOffset);
      const afterPart = fullSpanText.slice(innerOffset + selectedText.length);
      const replacement =
        (beforePart ? `${OPEN_TAG}${beforePart}${CLOSE_TAG}` : "") +
        selectedText +
        (afterPart ? `${OPEN_TAG}${afterPart}${CLOSE_TAG}` : "");

      const absStart = secStart + match.start;
      const absEnd = secStart + match.end;
      const applied = await this.applyReplacement(file, absStart, absEnd, needle, replacement);
      if (applied) sel.removeAllRanges();
      return;
    }

    const { before: domBefore, after: domAfter } = getRangeContext(blockEl, range);

    // Case B: Toggle OFF when selection wraps an existing <span class="hl-red">
    if (range.cloneContents().querySelector("span.hl-red")) {
      const needle = `${OPEN_TAG}${selectedText}${CLOSE_TAG}`;
      const candidates = findAllOccurrences(sectionRaw, needle);
      const match = pickBestMatch(sectionRaw, candidates, domBefore, domAfter);
      if (!match || match.ambiguous) {
        new Notice("选中内容跨过了已有标红边界，请只选中标红内部文字或按 Cmd+E 在编辑视图中调整");
        return;
      }
      const absStart = secStart + match.start;
      const absEnd = secStart + match.end;
      const applied = await this.applyReplacement(file, absStart, absEnd, needle, selectedText);
      if (applied) sel.removeAllRanges();
      return;
    }

    // Case C: Toggle ON (highlight plain text in Reading View)
    const candidates = findAllOccurrences(
      sectionRaw,
      selectedText,
      (start, end) =>
        !isInsideForbiddenSyntax(sectionRaw, start, end) &&
        !isInsideOpenRedSpan(sectionRaw, start)
    );
    const match = pickBestMatch(sectionRaw, candidates, domBefore, domAfter);
    if (!match) {
      new Notice("未在源码中定位到精确文本（可能跨过了加粗/链接/公式标记），请按 Cmd+E 在编辑视图按 Ctrl+Q 标红");
      return;
    }
    if (match.ambiguous) {
      new Notice("当前段落存在多处相同文本无法唯一区分，请多选几个相邻字或按 Cmd+E 在编辑视图标红");
      return;
    }

    const absStart = secStart + match.start;
    const absEnd = secStart + match.end;
    const replacement = `${OPEN_TAG}${selectedText}${CLOSE_TAG}`;
    const applied = await this.applyReplacement(file, absStart, absEnd, selectedText, replacement);
    if (applied) sel.removeAllRanges();
  }

  async applyReplacement(file, absStart, absEnd, expected, replacement) {
    let changed = false;
    await this.app.vault.process(file, (cur) => {
      if (cur.slice(absStart, absEnd) !== expected) return cur;
      changed = true;
      return cur.slice(0, absStart) + replacement + cur.slice(absEnd);
    });
    if (!changed) {
      new Notice("文件内容已变化，未执行修改，请重试");
    }
    return changed;
  }
}

module.exports = ReadingRedHighlightPlugin;
