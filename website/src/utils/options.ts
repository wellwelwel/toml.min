import type { FlagName, PlaygroundOptions } from '../types.ts';
import {
  DEFAULT_OPTIONS,
  MAX_DEPTH_LIMIT,
  OPTION_NAMES,
} from '../constants.ts';

const DEPTH_DIGITS = /^\d{1,4}$/;

export const parseMaxDepth = (text: string): number | undefined => {
  if (!DEPTH_DIGITS.test(text)) return undefined;

  const maxDepth = Number(text);

  return maxDepth <= MAX_DEPTH_LIMIT ? maxDepth : undefined;
};

const readMaxDepth = (parameters: URLSearchParams): number => {
  const maxDepth = parameters.get('maxDepth');
  if (maxDepth === null) return DEFAULT_OPTIONS.maxDepth;

  return parseMaxDepth(maxDepth) ?? DEFAULT_OPTIONS.maxDepth;
};

const readFlag = (parameters: URLSearchParams, name: FlagName): boolean => {
  const flag = parameters.get(name);
  if (flag === null) return DEFAULT_OPTIONS[name];

  return flag === 'true';
};

export const readOptions = (
  parameters: URLSearchParams
): PlaygroundOptions => ({
  maxDepth: readMaxDepth(parameters),
  bigint: readFlag(parameters, 'bigint'),
  allowUnsafeKeys: readFlag(parameters, 'allowUnsafeKeys'),
});

export const toOptionEntries = (
  options: PlaygroundOptions
): [string, string][] =>
  OPTION_NAMES.filter((name) => options[name] !== DEFAULT_OPTIONS[name]).map(
    (name): [string, string] => [name, String(options[name])]
  );
