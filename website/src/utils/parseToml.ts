import type { ParseError, ParseOutcome, PlaygroundOptions } from '../types.ts';
import { parse, TomlError } from 'toml.min';
import { MAX_RESULT_LENGTH } from '../constants.ts';
import { formatResult } from './formatResult.ts';

const describeError = (error: unknown): ParseError => {
  if (error instanceof TomlError)
    return {
      label: `${error.name} [${error.code}]`,
      message: error.message,
      location: { line: error.line, column: error.column },
    };

  if (error instanceof Error)
    return { label: error.name, message: error.message, location: undefined };

  return { label: 'Error', message: String(error), location: undefined };
};

export const parseToml = (
  source: string,
  options: PlaygroundOptions
): ParseOutcome => {
  try {
    const value = parse(source, options);

    return {
      status: 'parsed',
      result: formatResult(value, MAX_RESULT_LENGTH),
    };
  } catch (error) {
    return { status: 'failed', error: describeError(error) };
  }
};
