/**
 * Checks the conventions of distram's theory book (docs/src) against the code that implements it.
 *
 *   deno run --allow-read docs/check.ts
 *   deno run --allow-read --allow-env --allow-net=registry.npmjs.org docs/check.ts --katex
 *   deno run --allow-read docs/check.ts --book        (after `mdbook build docs`)
 *
 * - Labels: every `\tag{...}` in display math is unique, well formed, and carries the prefix of
 *   the chapter it sits in.
 * - References: every "(label)" with a known prefix, in the book, in the Rust or Python sources or
 *   in the tests, names an existing label.
 * - Includes: every `{{#include path:anchor}}` names an existing file holding that
 *   ANCHOR/ANCHOR_END pair, and the anchor is a label.
 * - Anchors: every ANCHOR in the sources is a label and is included in the book, and an equation
 *   anchored in the Rust engine is anchored in the numpy twin, and the reverse.
 * - Typesetting (--katex): every formula renders with KaTeX in strict mode, as mdbook-katex
 *   renders it, and its rendered text holds no character that mdBook's markdown pass acts on.
 *   mdbook-katex inserts the rendered HTML before that pass, so a "~" from \tilde becomes
 *   strikethrough.
 * - The built book (--book): each page of docs/book holds as many formulas as its source, and
 *   no formula contains an element that KaTeX did not write.
 */

const PREFIXES = [
  "notation",
  "model",
  "family",
  "penalty",
  "identify",
  "step",
  "fs",
  "loop",
  "grad",
  "cert",
  "post",
];
const LABEL = new RegExp(`^(${PREFIXES.join("|")})(-[a-z0-9]+)+$`);
const REF = new RegExp(`\\(((?:${PREFIXES.join("|")})(?:-[a-z0-9]+)+)\\)`, "g");
const TAG = /\\tag\{([^}]*)\}/g;
const INCLUDE = /(?<!\\)\{\{#include\s+([^}:]+?)(?::([^}]+))?\}\}/g;
const ANCHOR = /ANCHOR:\s*([\w-]+)/;
const ANCHOR_END = /ANCHOR_END:\s*([\w-]+)/;
/** Inline math, which may wrap a line but not cross a blank one; `\$` is a literal dollar. */
const INLINE_MATH = /(?<!\\)\$((?:[^$\n]|\n(?![ \t]*\n))+?)(?<!\\)\$/g;
/** Characters mdBook's markdown pass acts on when they appear in a pre-rendered formula's text. */
const MARKDOWN_ACTIVE = new Map([
  ["~", "strikethrough (\\tilde renders one; use \\widetilde{...})"],
  ["*", "emphasis"],
  ["_", "emphasis"],
  ["`", "a code span"],
  ["\\", "an escape (\\backslash renders one; use \\setminus)"],
]);
/** Elements KaTeX writes in its HTML output. */
const KATEX_ELEMENTS = new Set(["span", "svg", "path", "line", "rect", "g", "use", "defs"]);
const VOID_ELEMENTS = new Set(["br", "img", "hr", "input", "meta", "link", "wbr", "source"]);
const TAG_TOKEN = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/g;
const RUST_ROOT = "crates/distram/src";
const TWIN_ROOT = "python/distram/twin";
const SKIP_DIRS = new Set([
  ".git",
  "target",
  "node_modules",
  ".venv",
  "__pycache__",
  "book",
]);

type Kind = "text" | "code" | "display";
interface Segment {
  kind: Kind;
  body: string;
  line: number;
}
interface Formula {
  tex: string;
  display: boolean;
  where: string;
  page: string;
}

const root = decodeURIComponent(new URL("..", import.meta.url).pathname)
  .replace(/\/$/, "");
const errors: string[] = [];

function normalize(path: string): string {
  const out: string[] = [];
  for (const part of path.split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") out.pop();
    else out.push(part);
  }
  return "/" + out.join("/");
}

function relative(path: string): string {
  return path.startsWith(root + "/") ? path.slice(root.length + 1) : path;
}

function exists(path: string): boolean {
  try {
    Deno.statSync(path);
    return true;
  } catch {
    return false;
  }
}

function walk(dir: string, suffixes: string[]): string[] {
  if (!exists(dir)) return [];
  const found: string[] = [];
  for (const entry of Deno.readDirSync(dir)) {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory) {
      if (!SKIP_DIRS.has(entry.name)) found.push(...walk(path, suffixes));
    } else if (suffixes.some((s) => entry.name.endsWith(s))) {
      found.push(path);
    }
  }
  return found.sort();
}

/** Splits a chapter into prose, fenced code and display math, keeping first-line numbers. */
function segments(src: string, file: string): Segment[] {
  const lines = src.split("\n");
  const out: Segment[] = [];
  let buffer: string[] = [];
  let bufferLine = 1;
  const flush = () => {
    if (buffer.length) {
      out.push({ kind: "text", body: buffer.join("\n"), line: bufferLine });
    }
    buffer = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    const fence = trimmed.match(/^(`{3,}|~{3,})/);
    if (fence || trimmed === "$$") {
      flush();
      const start = i;
      const body: string[] = [];
      const closes = fence
        ? (t: string) => t.startsWith(fence[1]) && t.replace(fence[1], "").trim() === ""
        : (t: string) => t === "$$";
      for (i++; i < lines.length && !closes(lines[i].trim()); i++) body.push(lines[i]);
      if (i >= lines.length) {
        errors.push(
          `${file}:${start + 1}: unterminated ${fence ? "code fence" : "display math"}`,
        );
      }
      out.push({
        kind: fence ? "code" : "display",
        body: body.join("\n"),
        line: start + 1,
      });
      continue;
    }
    if (trimmed.includes("$$")) {
      errors.push(
        `${file}:${i + 1}: display math opens and closes with $$ on lines of their own`,
      );
    }
    if (!buffer.length) bufferLine = i + 1;
    buffer.push(lines[i]);
  }
  flush();
  return out;
}

function chapterPrefix(file: string): string | undefined {
  const m = file.match(/(?:^|\/)ch(\d+)-[^/]*\.md$/);
  return m ? PREFIXES[Number(m[1])] : undefined;
}

// ---------------------------------------------------------------- the book
const bookDir = `${root}/docs/src`;
const chapters = walk(bookDir, [".md"]);
const labels = new Map<string, string>();
const references: { label: string; where: string }[] = [];
const includes: { file: string; anchor: string; where: string }[] = [];
const formulas: Formula[] = [];

for (const path of chapters) {
  const file = relative(path);
  const prefix = chapterPrefix(path);
  const segs = segments(Deno.readTextFileSync(path), file);
  for (const seg of segs) {
    const where = `${file}:${seg.line}`;
    for (const m of seg.body.matchAll(REF)) references.push({ label: m[1], where });
    for (const m of seg.body.matchAll(INCLUDE)) {
      if (!m[2]) {
        errors.push(`${where}: include of ${m[1]} names no anchor`);
        continue;
      }
      const target = normalize(`${path.slice(0, path.lastIndexOf("/"))}/${m[1].trim()}`);
      includes.push({ file: target, anchor: m[2].trim(), where });
    }
    if (seg.kind === "display") {
      formulas.push({ tex: seg.body, display: true, where, page: path });
      const tags = [...seg.body.matchAll(TAG)].map((m) => m[1]);
      if (tags.length > 1) errors.push(`${where}: more than one \\tag in one display`);
      for (const tag of tags) {
        if (!LABEL.test(tag)) {
          errors.push(`${where}: malformed label "${tag}"`);
        } else if (prefix === undefined) {
          errors.push(`${where}: label "${tag}" outside a chapter file`);
        } else if (!tag.startsWith(prefix + "-")) {
          errors.push(`${where}: label "${tag}" lacks this chapter's prefix "${prefix}-"`);
        }
        if (labels.has(tag)) {
          errors.push(`${where}: label "${tag}" already defined at ${labels.get(tag)}`);
        } else labels.set(tag, where);
      }
    }
    if (seg.kind === "text") {
      // Code spans are blanked, not removed, so that offsets keep their line numbers.
      const prose = seg.body.replace(/`[^`\n]*`/g, (span) => " ".repeat(span.length));
      const lines = prose.split("\n");
      const lineStarts = lines.map((_, k) =>
        lines.slice(0, k).reduce((sum, l) => sum + l.length + 1, 0)
      );
      for (const m of prose.matchAll(INLINE_MATH)) {
        const k = lineStarts.findLastIndex((start) => start <= m.index!);
        const lineWhere = `${file}:${seg.line + k}`;
        formulas.push({ tex: m[1], display: false, where: lineWhere, page: path });
        if (m[1].includes("\\tag")) errors.push(`${lineWhere}: \\tag in inline math`);
        if (lines[k].trimStart().startsWith("|") && m[1].includes("|")) {
          errors.push(
            `${lineWhere}: "|" inside math in a table row splits the cell; use \\lvert, \\rvert`,
          );
        }
      }
    }
  }
}

// ---------------------------------------------------------------- the sources
const sources = [
  ...walk(`${root}/crates`, [".rs"]),
  ...walk(`${root}/python`, [".py"]),
  ...walk(`${root}/tests`, [".rs", ".py"]),
];
const anchors = new Map<string, Set<string>>();

for (const path of sources) {
  const file = relative(path);
  const open = new Map<string, number>();
  const found = new Set<string>();
  Deno.readTextFileSync(path).split("\n").forEach((line, k) => {
    const where = `${file}:${k + 1}`;
    for (const m of line.matchAll(REF)) references.push({ label: m[1], where });
    const end = line.match(ANCHOR_END);
    const start = end ? null : line.match(ANCHOR);
    if (start) {
      if (!LABEL.test(start[1])) {
        errors.push(`${where}: anchor "${start[1]}" is not a label`);
      }
      if (open.has(start[1]) || found.has(start[1])) {
        errors.push(`${where}: anchor "${start[1]}" opened twice`);
      }
      open.set(start[1], k + 1);
    }
    if (end) {
      if (!open.has(end[1])) errors.push(`${where}: ANCHOR_END "${end[1]}" without ANCHOR`);
      open.delete(end[1]);
      found.add(end[1]);
    }
  });
  for (const [name, line] of open) errors.push(`${file}:${line}: anchor "${name}" never closed`);
  anchors.set(path, found);
}

// ---------------------------------------------------------------- cross-checks
for (const ref of references) {
  if (!labels.has(ref.label)) {
    errors.push(`${ref.where}: reference to undefined label (${ref.label})`);
  }
}

const included = new Set<string>();
for (const inc of includes) {
  const found = anchors.get(inc.file);
  if (!exists(inc.file)) {
    errors.push(`${inc.where}: include of missing file ${relative(inc.file)}`);
  } else if (!found || !found.has(inc.anchor)) {
    errors.push(`${inc.where}: ${relative(inc.file)} has no anchor "${inc.anchor}"`);
  }
  if (!labels.has(inc.anchor)) {
    errors.push(`${inc.where}: included anchor "${inc.anchor}" is not a label`);
  }
  included.add(`${inc.file}#${inc.anchor}`);
}

const anchoredIn = (dir: string) => {
  const set = new Set<string>();
  for (const [path, found] of anchors) {
    if (!path.startsWith(`${root}/${dir}/`)) continue;
    for (const name of found) {
      set.add(name);
      if (!included.has(`${path}#${name}`)) {
        errors.push(`${relative(path)}: (${name}) is anchored but not shown in the book`);
      }
      if (!labels.has(name)) errors.push(`${relative(path)}: anchor "${name}" is not a label`);
    }
  }
  return set;
};
const inRust = anchoredIn(RUST_ROOT);
const inTwin = anchoredIn(TWIN_ROOT);
for (const name of inRust) {
  if (!inTwin.has(name)) errors.push(`(${name}) is implemented in Rust but not in the numpy twin`);
}
for (const name of inTwin) {
  if (!inRust.has(name)) errors.push(`(${name}) is implemented in the numpy twin but not in Rust`);
}

// ---------------------------------------------------------------- typesetting
if (Deno.args.includes("--katex")) {
  // KaTeX 0.16.4 is the version mdbook-katex 0.10.0 bundles and links its stylesheet for.
  const katex = (await import("npm:katex@0.16.4")).default;
  for (const f of formulas) {
    let html: string;
    try {
      html = katex.renderToString(f.tex, {
        displayMode: f.display,
        output: "html",
        throwOnError: true,
        strict: "error",
      });
    } catch (e) {
      errors.push(`${f.where}: KaTeX: ${(e as Error).message}`);
      continue;
    }
    const text = html.replace(/<[^>]*>/g, "");
    for (const [ch, effect] of MARKDOWN_ACTIVE) {
      if (text.includes(ch)) {
        errors.push(`${f.where}: renders "${ch}", which mdBook's markdown pass reads as ${effect}`);
      }
    }
  }
}

// ---------------------------------------------------------------- the built book
/** Counts the formulas in a built page's main content, and lists foreign elements inside them. */
function scanPage(html: string): { count: number; foreign: string[] } {
  const main = html.match(/<main>([\s\S]*)<\/main>/)?.[1] ?? "";
  const stack: { tag: string; root: boolean }[] = [];
  const foreign: string[] = [];
  let depth = 0;
  let count = 0;
  for (const [, closing, name, attrs, selfClosing] of main.matchAll(TAG_TOKEN)) {
    const tag = name.toLowerCase();
    if (closing) {
      while (stack.length) {
        const top = stack.pop()!;
        if (top.root) depth--;
        if (top.tag === tag) break;
      }
      continue;
    }
    const classes = attrs.match(/\bclass="([^"]*)"/)?.[1].split(/\s+/) ?? [];
    const root = depth === 0 && (classes.includes("katex-display") || classes[0] === "katex");
    if (root) count++;
    if (depth > 0 && !KATEX_ELEMENTS.has(tag)) foreign.push(tag);
    if (selfClosing || VOID_ELEMENTS.has(tag)) continue;
    stack.push({ tag, root });
    if (root) depth++;
  }
  return { count, foreign };
}

let rendered = 0;
if (Deno.args.includes("--book")) {
  for (const path of chapters) {
    const name = path.slice(path.lastIndexOf("/") + 1);
    if (name === "SUMMARY.md") continue;
    const page = `${root}/docs/book/${name === "README.md" ? "index" : name.slice(0, -3)}.html`;
    if (!exists(page)) {
      errors.push(`${relative(page)}: missing; build the book first (mdbook build docs)`);
      continue;
    }
    const { count, foreign } = scanPage(Deno.readTextFileSync(page));
    rendered += count;
    const expected = formulas.filter((f) => f.page === path).length;
    if (count !== expected) {
      errors.push(`${relative(page)}: ${count} formulas rendered, ${expected} in the source`);
    }
    for (const tag of new Set(foreign)) {
      errors.push(`${relative(page)}: <${tag}> inside a formula; the markdown pass altered it`);
    }
  }
}

// ---------------------------------------------------------------- report
const implemented = new Set([...inRust, ...inTwin]);
const pending = [...labels.keys()].filter((l) => !implemented.has(l));
console.log(
  `${chapters.length} pages, ${labels.size} labels, ${references.length} references, ` +
    `${includes.length} includes, ${sources.length} source files, ${formulas.length} formulas` +
    (Deno.args.includes("--katex") ? " typeset" : "") +
    (Deno.args.includes("--book") ? `, ${rendered} found in the built book` : ""),
);
console.log(`${pending.length} of ${labels.size} labels have no code yet`);
if (errors.length) {
  for (const e of errors) console.error(e);
  console.error(`${errors.length} error(s)`);
  Deno.exit(1);
}
