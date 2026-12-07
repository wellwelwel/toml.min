import type {
  BracketPair,
  Brackets,
  FormattedResult,
  ResultEntry,
  ResultToken,
  ResultTokenKind,
} from '../types.ts';
import { LocalDateOrTime, OffsetDateTime } from 'toml.min';

const ARRAY_BRACKETS: Brackets = {
  empty: '[]',
  block: ['[', ']'],
  inline: ['[', ']'],
};
const TABLE_BRACKETS: Brackets = {
  empty: '{}',
  block: ['{', '}'],
  inline: ['{ ', ' }'],
};
const INDENTATION = '  ';
const MAX_INLINE_LENGTH = 60;
const MAX_INLINE_ENTRIES = MAX_INLINE_LENGTH / 3;
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;
const INVISIBLE_CHARACTERS =
  /[\u007f-\u009f\u00ad\u061c\u180e\u200b-\u200f\u2028-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/g;

const isDateOrTime = (
  value: unknown
): value is OffsetDateTime | LocalDateOrTime =>
  value instanceof OffsetDateTime || value instanceof LocalDateOrTime;

const isCollection = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !isDateOrTime(value);

const isArray = (value: unknown): value is readonly unknown[] =>
  Array.isArray(value);

const escapeInvisible = (character: string) =>
  `\\u${character.charCodeAt(0).toString(16).padStart(4, '0')}`;

const quote = (text: string) =>
  JSON.stringify(text).replace(INVISIBLE_CHARACTERS, escapeInvisible);

const formatKey = (key: string) => {
  if (key === '__proto__') return "['__proto__']";

  return IDENTIFIER.test(key) ? key : quote(key);
};

const describeNumber = (value: number) =>
  Object.is(value, -0) ? '-0' : String(value);

const describePrimitive = (value: unknown): ResultToken => {
  if (typeof value === 'string') return { text: quote(value), kind: 'string' };
  if (typeof value === 'bigint') return { text: `${value}n`, kind: 'number' };
  if (typeof value === 'number')
    return { text: describeNumber(value), kind: 'number' };
  if (typeof value === 'boolean')
    return { text: String(value), kind: 'boolean' };

  return { text: String(value), kind: 'plain' };
};

const describeOffsetDateTime = (value: OffsetDateTime): ResultToken[] => [
  { text: 'OffsetDateTime', kind: 'type' },
  { text: ' { text: ', kind: 'plain' },
  { text: quote(value.text), kind: 'string' },
  { text: ' }', kind: 'plain' },
];

const describeLocalDateOrTime = (value: LocalDateOrTime): ResultToken[] => [
  { text: 'LocalDateOrTime', kind: 'type' },
  { text: ' { kind: ', kind: 'plain' },
  { text: quote(value.kind), kind: 'string' },
  { text: ', text: ', kind: 'plain' },
  { text: quote(value.text), kind: 'string' },
  { text: ' }', kind: 'plain' },
];

const describeScalar = (value: unknown): ResultToken[] => {
  if (value instanceof OffsetDateTime) return describeOffsetDateTime(value);
  if (value instanceof LocalDateOrTime) return describeLocalDateOrTime(value);

  return [describePrimitive(value)];
};

const entriesOf = (collection: Record<string, unknown>): ResultEntry[] =>
  isArray(collection)
    ? collection.map((value) => ({ key: undefined, value }))
    : Object.keys(collection).map((key) => ({
        key: formatKey(key),
        value: collection[key],
      }));

const lengthOf = (tokens: ResultToken[]) =>
  tokens.reduce((total, token) => total + token.text.length, 0);

const inlineLength = (entries: ResultEntry[], scalars: ResultToken[][]) =>
  entries.reduce(
    (total, entry, index) =>
      total + (entry.key?.length ?? 0) + lengthOf(scalars[index]) + 2,
    0
  );

const describeInline = (
  entries: ResultEntry[]
): ResultToken[][] | undefined => {
  if (entries.length > MAX_INLINE_ENTRIES) return undefined;
  if (entries.some((entry) => isCollection(entry.value))) return undefined;

  const scalars = entries.map((entry) => describeScalar(entry.value));

  return inlineLength(entries, scalars) <= MAX_INLINE_LENGTH
    ? scalars
    : undefined;
};

export const formatResult = (
  value: unknown,
  limit: number
): FormattedResult => {
  const tokens: ResultToken[] = [];
  let length = 0;
  let truncated = false;

  const write = (text: string, kind: ResultTokenKind) => {
    if (truncated) return;

    const visible = text.slice(0, limit - length);
    const last = tokens.at(-1);

    truncated = visible.length < text.length;
    length += visible.length;

    if (visible === '') return;
    if (last?.kind === kind) {
      last.text += visible;
      return;
    }

    tokens.push({ text: visible, kind });
  };

  const writeTokens = (scalar: ResultToken[]) => {
    for (const token of scalar) write(token.text, token.kind);
  };

  const writeKey = (key: string | undefined) => {
    if (key !== undefined) write(`${key}: `, 'plain');
  };

  const writeInline = (
    entries: ResultEntry[],
    scalars: ResultToken[][],
    [open, close]: BracketPair
  ) => {
    write(open, 'plain');

    for (const [index, entry] of entries.entries()) {
      if (index > 0) write(', ', 'plain');

      writeKey(entry.key);
      writeTokens(scalars[index]);
    }

    write(close, 'plain');
  };

  const writeBlock = (
    entries: ResultEntry[],
    [open, close]: BracketPair,
    indentation: string
  ) => {
    const innerIndentation = indentation + INDENTATION;

    write(open, 'plain');

    for (const [index, entry] of entries.entries()) {
      if (truncated) return;

      write(`${index > 0 ? ',' : ''}\n${innerIndentation}`, 'plain');
      writeKey(entry.key);
      writeValue(entry.value, innerIndentation);
    }

    write(`\n${indentation}${close}`, 'plain');
  };

  const writeCollection = (
    collection: Record<string, unknown>,
    indentation: string
  ) => {
    const brackets = isArray(collection) ? ARRAY_BRACKETS : TABLE_BRACKETS;
    const entries = entriesOf(collection);

    if (entries.length === 0) {
      write(brackets.empty, 'plain');
      return;
    }

    const scalars = describeInline(entries);

    if (scalars === undefined) {
      writeBlock(entries, brackets.block, indentation);
      return;
    }

    writeInline(entries, scalars, brackets.inline);
  };

  const writeValue = (current: unknown, indentation: string): void => {
    if (truncated) return;
    if (isCollection(current)) {
      writeCollection(current, indentation);
      return;
    }

    writeTokens(describeScalar(current));
  };

  writeValue(value, '');

  return { tokens, truncated };
};
