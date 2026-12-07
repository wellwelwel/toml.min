import type { PlaygroundOptions } from '../src/types.ts';
import { describe, it, strict } from 'poku';
import { DEFAULT_OPTIONS } from '../src/constants.ts';
import { formatResult } from '../src/utils/formatResult.ts';
import { parseToml } from '../src/utils/parseToml.ts';

const outcomeOf = (source: string, options?: Partial<PlaygroundOptions>) =>
  parseToml(source, { ...DEFAULT_OPTIONS, ...options });

const textOf = (source: string, options?: Partial<PlaygroundOptions>) => {
  const outcome = outcomeOf(source, options);

  if (outcome.status === 'failed')
    return `${outcome.error.label}: ${outcome.error.message}`;

  return outcome.result.tokens.map((token) => token.text).join('');
};

describe('The result shows values JSON cannot represent', () => {
  const values = {
    'negative zero': ['a = -0.0', '{ a: -0 }'],
    'not a number': ['a = nan', '{ a: NaN }'],
    infinity: ['a = inf', '{ a: Infinity }'],
    'negative infinity': ['a = -inf', '{ a: -Infinity }'],
    'a string with quotes': [`a = 'say "hi"'`, '{ a: "say \\"hi\\"" }'],
  };

  for (const [name, [source, expected]] of Object.entries(values)) {
    it(`as ${name}`, () => strict.equal(textOf(source), expected));
  }

  it('as a BigInt when the bigint option is on', () =>
    strict.equal(
      textOf('a = 9223372036854775807', { bigint: true }),
      '{ a: 9223372036854775807n }'
    ));
});

describe('The result shows dates and times as the classes toml.min returns', () => {
  const values = {
    'an offset date-time': [
      'a = 1979-05-27T07:32:00+05:30',
      '{ a: OffsetDateTime { text: "1979-05-27T07:32:00+05:30" } }',
    ],
    'a local date-time': [
      'a = 1979-05-27T07:32:00',
      `{
  a: LocalDateOrTime { kind: "date-time", text: "1979-05-27T07:32:00" }
}`,
    ],
    'a local date': [
      'a = 1979-05-27',
      '{ a: LocalDateOrTime { kind: "date", text: "1979-05-27" } }',
    ],
    'a local time': [
      'a = 07:32',
      '{ a: LocalDateOrTime { kind: "time", text: "07:32" } }',
    ],
  };

  for (const [name, [source, expected]] of Object.entries(values)) {
    it(`such as ${name}`, () => strict.equal(textOf(source), expected));
  }
});

describe('The result shows invisible characters as escapes', () => {
  const characters = {
    'a right-to-left override': ['\\u202E', '"\\u202e"'],
    'a zero-width space': ['\\u200B', '"\\u200b"'],
    'a byte order mark': ['\\uFEFF', '"\\ufeff"'],
    'a next line': ['\\u0085', '"\\u0085"'],
    'a line separator': ['\\u2028', '"\\u2028"'],
    'an escape': ['\\e', '"\\u001b"'],
    'a null character': ['\\u0000', '"\\u0000"'],
  };

  for (const [name, [sequence, expected]] of Object.entries(characters)) {
    it(`such as ${name} in a value`, () =>
      strict.equal(textOf(`a = "${sequence}"`), `{ a: ${expected} }`));
  }

  it('in a key', () =>
    strict.equal(textOf('"a\\u200Bb" = 1'), '{ "a\\u200bb": 1 }'));
});

describe('The result writes keys as an object literal reads them', () => {
  it('quoting keys that are not identifiers and marking an own __proto__', () =>
    strict.equal(
      textOf('plain = 1\n"two words" = 2\n"" = 3\n__proto__ = 4', {
        allowUnsafeKeys: true,
      }),
      `{ plain: 1, "two words": 2, "": 3, ['__proto__']: 4 }`
    ));
});

describe('The result layout', () => {
  it('keeps short scalar collections on one line and indents nested ones', () => {
    const source = `list = []

[server]
host = "localhost"
port = 8080
tags = ["web", "production"]

[empty]
`;

    strict.equal(
      textOf(source),
      `{
  list: [],
  server: {
    host: "localhost",
    port: 8080,
    tags: ["web", "production"]
  },
  empty: {}
}`
    );
  });
});

describe('The result size', () => {
  const oversizedValues = {
    'a long array': Array.from({ length: 10_000 }, () => 'x'),
    'a long string': 'x'.repeat(10_000),
  };

  for (const [name, value] of Object.entries(oversizedValues)) {
    it(`stops at the limit and says so for ${name}`, () => {
      const { tokens, truncated } = formatResult(value, 100);

      const length = tokens.reduce(
        (total, token) => total + token.text.length,
        0
      );

      strict.equal(length, 100);
      strict.equal(truncated, true);
    });
  }

  it('shows a value that fits the limit exactly in full', () => {
    const { tokens, truncated } = formatResult([1, 2], 6);

    strict.equal(tokens.map((token) => token.text).join(''), '[1, 2]');
    strict.equal(truncated, false);
  });
});

describe('A TOML error', () => {
  it('reports its code and the line and column where it happened', () => {
    const outcome = outcomeOf('a = 1\nb = "never closed\n');

    const reported =
      outcome.status === 'failed'
        ? { label: outcome.error.label, location: outcome.error.location }
        : outcome;

    strict.deepStrictEqual(reported, {
      label: 'TomlError [UNTERMINATED_STRING]',
      location: { line: 2, column: 5 },
    });
  });
});
