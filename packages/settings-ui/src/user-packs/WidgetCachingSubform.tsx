import {
  Button,
  TextField,
  SelectField,
  NumberField,
} from '@glzr/components';
import { IconX } from '@tabler/icons-solidjs';
import { createForm, Field } from 'smorf';
import { createEffect, createSignal, on, Show } from 'solid-js';
import type { WidgetCaching } from 'zebar';

export interface WidgetCachingSubformProps {
  value?: WidgetCaching;
  disabled?: boolean;
  onChange: (caching: WidgetCaching) => void;
}

export function WidgetCachingSubform(props: WidgetCachingSubformProps) {
  const cachingForm = createForm<WidgetCaching>(
    props.value ?? {
      // Default to one week (in seconds).
      defaultDuration: 7 * 24 * 60 * 60,
      rules: [],
    },
  );

  createEffect(
    on(
      () => props.value,
      value => cachingForm.setValue(value),
    ),
  );

  createEffect(
    on(
      () => cachingForm.value,
      value => {
        if (cachingForm.isDirty()) {
          props.onChange(value);
        }
      },
    ),
  );

  return (
    <div>
      <h3 class="text-lg font-semibold">缓存设置</h3>
      <p class="text-sm text-muted-foreground mb-3">
        小组件发出的网络请求会被缓存，以便离线可用并加快加载。
      </p>

      <div class="space-y-2 mb-3">
        <Field of={cachingForm} path="defaultDuration">
          {inputProps => (
            <CacheDurationField
              id="default-duration"
              label="默认缓存时长"
              disabled={props.disabled}
              {...inputProps()}
            />
          )}
        </Field>
      </div>

      <h3 class="text-sm font-medium">缓存规则</h3>
      <div class="space-y-2">
        {cachingForm.value.rules.map((_, index) => (
          <div class="flex items-center space-x-2">
            <Field of={cachingForm} path={`rules.${index}.urlRegex`}>
              {inputProps => (
                <TextField
                  id="rule-url"
                  placeholder="URL 正则"
                  class="flex-grow"
                  disabled={props.disabled}
                  {...inputProps()}
                />
              )}
            </Field>

            <Field of={cachingForm} path={`rules.${index}.duration`}>
              {inputProps => (
                <CacheDurationField
                  id={`rule-duration-${index}`}
                  disabled={props.disabled}
                  {...inputProps()}
                />
              )}
            </Field>

            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={props.disabled}
              onClick={() =>
                cachingForm.setFieldValue('rules', rules =>
                  rules.filter((_, i) => i !== index),
                )
              }
              aria-label="删除规则"
            >
              <IconX class="h-4 w-4" />
            </Button>
          </div>
        ))}

        <Button
          type="button"
          variant="outline"
          disabled={props.disabled}
          onClick={() =>
            cachingForm.setFieldValue('rules', rules => [
              ...rules,
              { urlRegex: '', duration: 0 },
            ])
          }
          class="w-full"
        >
          添加缓存规则 +
        </Button>
      </div>
    </div>
  );
}

interface CacheDurationFieldProps {
  id?: string;
  label?: string;
  value: number;
  disabled?: boolean;
  onChange: (value: number) => void;
  onBlur: () => void;
}

enum SelectOptions {
  OneHour,
  OneDay,
  OneWeek,
  NoCache,
  Custom,
}

function CacheDurationField(props: CacheDurationFieldProps) {
  const [selectValue, setSelectValue] = createSignal<SelectOptions>(
    toSelectValue(props.value),
  );

  const [customValue, setCustomValue] = createSignal<number | undefined>(
    selectValue() === SelectOptions.Custom ? props.value : undefined,
  );

  // Update the select value when the props value changes.
  createEffect(
    on(
      () => props.value,
      newValue => {
        const selectValue = toSelectValue(newValue);
        setSelectValue(selectValue);
        setCustomValue(
          selectValue === SelectOptions.Custom ? newValue : undefined,
        );
      },
      { defer: true },
    ),
  );

  function toSelectValue(value: number) {
    switch (value) {
      case 60 * 60:
        return SelectOptions.OneHour;
      case 24 * 60 * 60:
        return SelectOptions.OneDay;
      case 7 * 24 * 60 * 60:
        return SelectOptions.OneWeek;
      case 0:
        return SelectOptions.NoCache;
      default:
        return SelectOptions.Custom;
    }
  }

  function toDuration(value: SelectOptions) {
    switch (value) {
      case SelectOptions.OneHour:
        return 60 * 60;
      case SelectOptions.OneDay:
        return 24 * 60 * 60;
      case SelectOptions.OneWeek:
        return 7 * 24 * 60 * 60;
      case SelectOptions.NoCache:
        return 0;
      case SelectOptions.Custom:
        return customValue();
    }
  }

  return (
    <>
      <SelectField
        id={props.id}
        placeholder="选择缓存时长"
        label={props.label}
        disabled={props.disabled}
        options={
          [
            { value: SelectOptions.OneHour, label: '1 小时' },
            { value: SelectOptions.OneDay, label: '1 天' },
            { value: SelectOptions.OneWeek, label: '1 周' },
            { value: SelectOptions.Custom, label: '自定义' },
            {
              value: SelectOptions.NoCache,
              label: '不缓存',
            },
          ] as const
        }
        value={selectValue()}
        onChange={(value: SelectOptions) => {
          setSelectValue(value);

          if (value !== SelectOptions.Custom) {
            props.onChange(toDuration(value));
          }
        }}
        onBlur={props.onBlur}
      />

      <Show when={selectValue() === SelectOptions.Custom}>
        <NumberField
          id={props.id}
          placeholder="缓存时长（秒）"
          value={customValue()}
          disabled={props.disabled}
          onChange={value => {
            setCustomValue(value);
            props.onChange(value);
          }}
          onBlur={props.onBlur}
        />
      </Show>
    </>
  );
}
