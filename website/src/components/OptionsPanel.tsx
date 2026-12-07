import type {
  FlagName,
  FlagOptionProps,
  MaxDepthFieldProps,
  OptionsPanelProps,
} from '../types.ts';
import { useState } from 'react';
import { FLAG_NAMES, MAX_DEPTH_LIMIT } from '../constants.ts';
import { parseMaxDepth, toOptionEntries } from '../utils/options.ts';

const FLAG_DESCRIPTIONS: Record<FlagName, string> = {
  bigint: 'Returns integers as BigInt, up to the full 64 bits TOML allows.',
  allowUnsafeKeys: 'Accepts unsafe keys, such as __proto__.',
};

const MAX_DEPTH_ID = 'option-maxDepth';

const sectionTitleClassName =
  'mb-3 text-xs font-semibold uppercase tracking-wider text-muted';
const descriptionClassName = 'text-xs text-muted';

const FlagOption = ({ name, checked, onCheckedChange }: FlagOptionProps) => {
  const id = `option-${name}`;

  return (
    <div className='flex items-start gap-2'>
      <input
        id={id}
        type='checkbox'
        className='accent-accent mt-1 cursor-pointer'
        checked={checked}
        aria-describedby={`${id}-description`}
        onChange={(event) => onCheckedChange(event.target.checked)}
      />
      <div className='flex flex-col'>
        <label htmlFor={id} className='cursor-pointer'>
          <code>{name}</code>
        </label>
        <span id={`${id}-description`} className={descriptionClassName}>
          {FLAG_DESCRIPTIONS[name]}
        </span>
      </div>
    </div>
  );
};

const MaxDepthField = ({ value, onChange }: MaxDepthFieldProps) => {
  const [text, setText] = useState(String(value));
  const [shownValue, setShownValue] = useState(value);

  if (shownValue !== value) {
    setShownValue(value);
    setText(String(value));
  }

  const handleChange = (nextText: string) => {
    const maxDepth = parseMaxDepth(nextText);

    setText(nextText);

    if (maxDepth !== undefined) onChange(maxDepth);
  };

  return (
    <div className='flex flex-col gap-1'>
      <div className='flex items-center justify-between gap-2'>
        <label htmlFor={MAX_DEPTH_ID}>
          <code>maxDepth</code>
        </label>
        <input
          id={MAX_DEPTH_ID}
          type='number'
          inputMode='numeric'
          min={0}
          max={MAX_DEPTH_LIMIT}
          step={1}
          value={text}
          aria-invalid={parseMaxDepth(text) === undefined}
          aria-describedby={`${MAX_DEPTH_ID}-description`}
          className='border-border bg-bg text-text focus:border-accent aria-invalid:border-error w-20 rounded-md border px-2 py-1 font-mono text-sm outline-none'
          onChange={(event) => handleChange(event.target.value)}
          onBlur={() => setText(String(value))}
        />
      </div>
      <span id={`${MAX_DEPTH_ID}-description`} className={descriptionClassName}>
        How deep tables and arrays can nest below the root, however they are
        written: from 0 to {MAX_DEPTH_LIMIT}.
      </span>
    </div>
  );
};

export const OptionsPanel = ({
  options,
  onOptionChange,
  onReset,
}: OptionsPanelProps) => (
  <aside
    aria-label='Options'
    className='border-border bg-panel flex shrink-0 flex-col gap-6 overflow-y-auto border-b p-4 text-sm md:w-64 md:border-r md:border-b-0'
  >
    <fieldset className='flex flex-col gap-3'>
      <legend className={sectionTitleClassName}>Options</legend>
      <MaxDepthField
        value={options.maxDepth}
        onChange={(maxDepth) => onOptionChange('maxDepth', maxDepth)}
      />
      {FLAG_NAMES.map((flag) => (
        <FlagOption
          key={flag}
          name={flag}
          checked={options[flag]}
          onCheckedChange={(checked) => onOptionChange(flag, checked)}
        />
      ))}
    </fieldset>

    <button
      type='button'
      className='border-border text-text cursor-pointer self-start rounded-md border px-3 py-1 text-xs font-semibold transition hover:brightness-110 aria-disabled:cursor-default aria-disabled:opacity-40'
      aria-disabled={toOptionEntries(options).length === 0}
      onClick={onReset}
    >
      Reset options
    </button>
  </aside>
);
