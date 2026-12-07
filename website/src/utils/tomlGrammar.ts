import type { PrismGrammar } from 'prism-react-renderer';

export const TOML_GRAMMAR = {
  comment: { pattern: /#.*/, greedy: true },
  header: {
    pattern:
      /(^[ \t]*\[\[?[ \t]*)(?:[\w-]+|"(?:[^"\\\r\n]|\\.)*"|'[^'\r\n]*')(?:[ \t]*\.[ \t]*(?:[\w-]+|"(?:[^"\\\r\n]|\\.)*"|'[^'\r\n]*'))*(?=[ \t]*\])/m,
    lookbehind: true,
    greedy: true,
  },
  key: {
    pattern:
      /(^[ \t]*|[{,][ \t]*)(?:[\w-]+|"(?:[^"\\\r\n]|\\.)*"|'[^'\r\n]*')(?:[ \t]*\.[ \t]*(?:[\w-]+|"(?:[^"\\\r\n]|\\.)*"|'[^'\r\n]*'))*(?=[ \t]*=)/m,
    lookbehind: true,
    greedy: true,
  },
  string: [
    { pattern: /(?<!\\)"""(?:[^"\\]|\\[\s\S]|""?(?!"))*"{3,5}/, greedy: true },
    { pattern: /'''(?:[^']|''?(?!'))*'{3,5}/, greedy: true },
    { pattern: /(?<!\\)"(?:[^"\\\r\n]|\\.)*"/, greedy: true },
    { pattern: /'[^'\r\n]*'/, greedy: true },
  ],
  date: [
    /\b\d{4}-\d{2}-\d{2}(?:[Tt ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:[Zz]|[+-]\d{2}:\d{2})?)?\b/,
    /\b\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?\b/,
  ],
  number: [
    /\b0(?:x[\da-fA-F]+(?:_[\da-fA-F]+)*|o[0-7]+(?:_[0-7]+)*|b[01]+(?:_[01]+)*)\b/,
    /[+-]?\b\d+(?:_\d+)*(?:\.\d+(?:_\d+)*)?(?:[eE][+-]?\d+(?:_\d+)*)?\b/,
    /[+-]?\b(?:inf|nan)\b/,
  ],
  boolean: /\b(?:true|false)\b/,
  punctuation: /[.,=[\]{}]/,
} satisfies PrismGrammar;
