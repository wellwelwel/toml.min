import type { ParseOptions } from 'toml.min';

export type FlagName = 'bigint' | 'allowUnsafeKeys';

export type PlaygroundOptions = Required<ParseOptions>;

export type OptionName = keyof PlaygroundOptions;

export type PlaygroundState = {
  source: string;
  options: PlaygroundOptions;
};

export type ResultTokenKind =
  'plain' | 'string' | 'number' | 'boolean' | 'type';

export type ResultToken = {
  text: string;
  kind: ResultTokenKind;
};

export type ResultEntry = {
  key: string | undefined;
  value: unknown;
};

export type BracketPair = [open: string, close: string];

export type Brackets = {
  empty: string;
  block: BracketPair;
  inline: BracketPair;
};

export type FormattedResult = {
  tokens: ResultToken[];
  truncated: boolean;
};

export type ErrorLocation = {
  line: number;
  column: number;
};

export type ParseError = {
  label: string;
  message: string;
  location: ErrorLocation | undefined;
};

export type ParseOutcome =
  | { status: 'parsed'; result: FormattedResult }
  | { status: 'failed'; error: ParseError };

export type Shortcut = {
  label: string;
  key: string;
};

export type TextEdit = {
  value: string;
  selectionStart: number;
  selectionEnd: number;
};

export type AppProps = {
  initialState: PlaygroundState;
};

export type ToolbarProps = {
  optionsOpen: boolean;
  onToggleOptions: () => void;
  onShare: () => void;
  linkCopied: boolean;
};

export type OptionChangeHandler = <Name extends OptionName>(
  name: Name,
  value: PlaygroundOptions[Name]
) => void;

export type OptionsPanelProps = {
  options: PlaygroundOptions;
  onOptionChange: OptionChangeHandler;
  onReset: () => void;
};

export type FlagOptionProps = {
  name: FlagName;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
};

export type MaxDepthFieldProps = {
  value: number;
  onChange: (maxDepth: number) => void;
};

export type TomlEditorProps = {
  source: string;
  errorLine: number | undefined;
  onSourceChange: (source: string) => void;
};

export type ResultPanelProps = {
  outcome: ParseOutcome;
};
