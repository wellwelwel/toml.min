import type {
  FlagName,
  OptionName,
  PlaygroundOptions,
  PlaygroundState,
  Shortcut,
} from './types.ts';

export const DEFAULT_SOURCE = `# This is a TOML document

title = "TOML Example"

[owner]
name = "Tom Preston-Werner"
dob = 1979-05-27T07:32:00-08:00

[database]
enabled = true
ports = [ 8000, 8001, 8002 ]
data = [ ["delta", "phi"], [3.14] ]
temp_targets = { cpu = 79.5, case = 72.0 }

[servers]

[servers.alpha]
ip = "10.0.0.1"
role = "frontend"

[servers.beta]
ip = "10.0.0.2"
role = "backend"
`;

export const DEFAULT_OPTIONS: PlaygroundOptions = {
  maxDepth: 100,
  bigint: false,
  allowUnsafeKeys: false,
};

export const DEFAULT_STATE: PlaygroundState = {
  source: DEFAULT_SOURCE,
  options: DEFAULT_OPTIONS,
};

export const OPTION_NAMES: readonly OptionName[] = [
  'maxDepth',
  'bigint',
  'allowUnsafeKeys',
];

export const FLAG_NAMES: readonly FlagName[] = ['bigint', 'allowUnsafeKeys'];

export const MAX_DEPTH_LIMIT = 1000;

export const MAX_RESULT_LENGTH = 100_000;

export const SHORTCUTS = {
  toggleComment: { label: 'Toggle comment', key: '/' },
} satisfies Record<string, Shortcut>;
