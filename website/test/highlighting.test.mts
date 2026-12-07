import { describe, it, strict } from 'poku';
import { normalizeTokens, Prism } from 'prism-react-renderer';
import { TOML_GRAMMAR } from '../src/utils/tomlGrammar.ts';

const ONE_MEBIBYTE = 1_048_576;

const highlightedTextOf = (source: string) =>
  normalizeTokens(Prism.tokenize(source, TOML_GRAMMAR))
    .map((line) => line.map((token) => token.content).join(''))
    .join('\n');

describe('The editor highlights hostile TOML as large as a share link carries', () => {
  const payloads = {
    'escaped quotes after a basic string opener': `a = "${'\\"'.repeat(ONE_MEBIBYTE / 2)}`,
    'escaped quotes after a multi-line string opener': `a = """${'\\"""'.repeat(ONE_MEBIBYTE / 4)}`,
    'an unterminated multi-line literal string': `a = '''${"''x".repeat(ONE_MEBIBYTE / 4)}`,
    'escaped quotes inside a quoted key': `"${'\\"'.repeat(ONE_MEBIBYTE / 2)}`,
    'inline table keys made of escaped quotes': `a = {${',"\\"'.repeat(ONE_MEBIBYTE / 4)}`,
    'a dotted key that never reaches an equals sign': `${'a.'.repeat(ONE_MEBIBYTE / 2)}a`,
    'a table header that never closes': `[${'a.'.repeat(ONE_MEBIBYTE / 2)}a`,
  };

  for (const [name, source] of Object.entries(payloads)) {
    it(`showing every character of ${name}`, () =>
      strict.equal(highlightedTextOf(source), source));
  }
});
