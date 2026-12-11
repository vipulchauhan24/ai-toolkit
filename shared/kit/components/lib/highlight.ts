// A small syntax highlighter for the code the kit shows: TypeScript and JavaScript, JSON, shell, Python, CSS and
// HTML. It splits code into tokens by a few patterns per language and nothing more: no grammar, no package. Colours
// come from the deal's soft-text roles, so code follows the palette and dark mode like the rest of a screen.

export type Language = "ts" | "js" | "tsx" | "json" | "bash" | "python" | "css" | "html" | "text";
export type TokenKind = "plain" | "keyword" | "string" | "number" | "comment" | "property";
export type Token = { text: string; kind: TokenKind };

/** The class of each kind of token: roles only. */
export const tokenClass: Record<TokenKind, string> = {
  plain: "text-text",
  keyword: "text-accent-soft-text",
  string: "text-success-soft-text",
  number: "text-warning-soft-text",
  comment: "text-text-muted",
  property: "text-info-soft-text",
};

const words = (list: string) => new RegExp(`\\b(?:${list.split(" ").join("|")})\\b`, "y");

type Rule = [TokenKind, RegExp];

const jsWords = words(
  "const let var function return if else for while do switch case break continue new class extends import export from default async await type interface enum implements public private protected readonly as of in typeof instanceof try catch finally throw yield void null undefined true false this super satisfies keyof",
);

const rules: Record<Exclude<Language, "text">, Rule[]> = {
  ts: [
    ["comment", /\/\/[^\n]*|\/\*[\s\S]*?\*\//y],
    ["string", /`(?:\\[\s\S]|[^\\`])*`|"(?:\\.|[^\\"\n])*"|'(?:\\.|[^\\'\n])*'/y],
    ["number", /\b\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?n?\b/y],
    ["keyword", jsWords],
    ["property", /\b[A-Za-z_$][\w$]*(?=\s*:(?!:))/y],
  ],
  js: [],
  tsx: [],
  json: [
    ["property", /"(?:\\.|[^\\"\n])*"(?=\s*:)/y],
    ["string", /"(?:\\.|[^\\"\n])*"/y],
    ["number", /-?\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b/y],
    ["keyword", words("true false null")],
  ],
  bash: [
    ["comment", /#[^\n]*/y],
    ["string", /"(?:\\.|[^\\"])*"|'[^']*'/y],
    ["property", /\$\{?[A-Za-z_][\w]*\}?/y],
    ["keyword", words("if then else elif fi for in do done while case esac export function return sudo")],
    ["number", /\b\d+\b/y],
  ],
  python: [
    ["comment", /#[^\n]*/y],
    ["string", /"""[\s\S]*?"""|'''[\s\S]*?'''|[rbf]?"(?:\\.|[^\\"\n])*"|[rbf]?'(?:\\.|[^\\'\n])*'/y],
    ["number", /\b\d[\d_]*(?:\.\d+)?\b/y],
    ["keyword", words("def class return if elif else for while in not and or is import from as with try except finally raise yield lambda pass break continue None True False async await self")],
  ],
  css: [
    ["comment", /\/\*[\s\S]*?\*\//y],
    ["string", /"[^"\n]*"|'[^'\n]*'/y],
    ["property", /(?:--)?[a-z-]+(?=\s*:)/y],
    ["number", /-?\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|ms|s|deg)?\b/y],
    ["keyword", /@[a-z-]+|!important/y],
  ],
  html: [
    ["comment", /<!--[\s\S]*?-->/y],
    ["keyword", /<\/?[A-Za-z][\w-]*|\/?>/y],
    ["property", /\b[a-z][\w:-]*(?==)/y],
    ["string", /"[^"]*"|'[^']*'/y],
  ],
};
rules.js = rules.ts;
rules.tsx = rules.ts;

/** The code as lines of tokens. A token that spans lines (a block comment) is cut at each line break. */
export function highlight(code: string, language: Language): Token[][] {
  const list = language === "text" ? [] : rules[language];
  const tokens: Token[] = [];
  let plain = "";
  let i = 0;
  while (i < code.length) {
    let hit: Token | null = null;
    for (const [kind, re] of list) {
      re.lastIndex = i;
      const m = re.exec(code);
      if (m && m[0].length > 0) {
        hit = { text: m[0], kind };
        break;
      }
    }
    if (hit) {
      if (plain) tokens.push({ text: plain, kind: "plain" });
      plain = "";
      tokens.push(hit);
      i += hit.text.length;
    } else {
      // a word that no rule takes is passed whole, so a pattern never starts inside it
      const word = /[\w$]+/y;
      word.lastIndex = i;
      const w = word.exec(code);
      const step = w ? w[0].length : 1;
      plain += code.slice(i, i + step);
      i += step;
    }
  }
  if (plain) tokens.push({ text: plain, kind: "plain" });

  const lines: Token[][] = [[]];
  for (const token of tokens) {
    const parts = token.text.split("\n");
    parts.forEach((part, k) => {
      if (k > 0) lines.push([]);
      if (part) lines[lines.length - 1]!.push({ text: part, kind: token.kind });
    });
  }
  return lines;
}
