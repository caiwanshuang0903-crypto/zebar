import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  TextField,
  SelectField,
  SwitchField,
  TooltipContent,
  Tooltip,
  TooltipTrigger,
  ChipField,
} from '@glzr/components';
import { IconAlertTriangle, IconTrash } from '@tabler/icons-solidjs';
import { createForm, Field, FormState } from 'smorf';
import { batch, createEffect, on, Show } from 'solid-js';
import { configSchemas, WidgetConfig } from 'zebar';

import { WidgetCachingSubform } from './WidgetCachingSubform';

export interface WidgetConfigFormProps {
  config: WidgetConfig;
  packId: string;
  disabled?: boolean;
  onChange: (form: FormState<WidgetConfig>) => void;
}

export function WidgetConfigForm(props: WidgetConfigFormProps) {
  const configForm = createForm<WidgetConfig>(props.config, {
    schema: configSchemas.widget,
  });

  // Update the form when the config is different.
  createEffect(
    on(
      () => [props.packId, props.config.name],
      ([id, name], prev) => {
        const [prevId, prevName] = prev ?? [null, null];

        if (id !== prevId || name !== prevName) {
          configForm.unsetDirty();
          configForm.unsetTouched();
          configForm.setValue(props.config);
        }
      },
      { defer: true },
    ),
  );

  // Broadcast the form changes to the parent.
  createEffect(
    on(
      () => configForm.value,
      () => props.onChange(configForm),
    ),
  );

  function addNewShellCommand() {
    // 'privileges' key might not already exist for configs prior to
    // v2.7.0.
    configForm.setFieldValue('privileges', privileges => ({
      ...privileges,
      shellCommands: [
        ...privileges.shellCommands,
        {
          program: 'curl',
          argsRegex: '.*',
        },
      ],
    }));
  }

  function deleteShellCommand(targetIndex: number) {
    configForm.setFieldValue('privileges.shellCommands', commands =>
      commands.filter((_, index) => index !== targetIndex),
    );
  }

  function addNewPreset() {
    configForm.setFieldValue('presets', presets => [
      ...presets,
      {
        name: presets.length ? `default${presets.length + 1}` : 'default',
        anchor: 'center',
        offsetX: '0px',
        offsetY: '0px',
        width: '50%',
        height: '50%',
        monitorSelection: {
          type: 'all',
        },
        dockToEdge: {
          enabled: false,
          edge: null,
          windowMargin: '0px',
        },
      },
    ]);
  }

  function deletePreset(targetIndex: number) {
    configForm.setFieldValue('presets', presets =>
      presets.filter((_, index) => index !== targetIndex),
    );
  }

  function anchorToEdges(
    anchor: string,
  ): ('top' | 'left' | 'right' | 'bottom')[] {
    switch (anchor) {
      case 'top_left':
        return ['top', 'left'];
      case 'top_center':
        return ['top'];
      case 'top_right':
        return ['top', 'right'];
      case 'center_left':
        return ['left'];
      case 'center':
        return [];
      case 'center_right':
        return ['right'];
      case 'bottom_left':
        return ['bottom', 'left'];
      case 'bottom_center':
        return ['bottom'];
      case 'bottom_right':
        return ['bottom', 'right'];
      default:
        throw new Error(`Invalid anchor: ${anchor}`);
    }
  }

  return (
    <div class="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle class="text-lg font-semibold">
            小组件设置
          </CardTitle>
        </CardHeader>

        <CardContent class="space-y-4">
          <Field of={configForm} path="htmlPath">
            {(inputProps, field) => (
              <TextField
                id="html-path"
                label="HTML 路径"
                placeholder="path/to/widget.html"
                disabled={props.disabled}
                error={field.error()}
                {...inputProps()}
              />
            )}
          </Field>

          <Field of={configForm} path="includeFiles">
            {(inputProps, field) => (
              <ChipField
                label="包含的文件路径"
                description="会随小组件一起打包和提供的文件（如 HTML、CSS、JS、图片）。支持 '*.js' 或 'dist/**' 这类通配符模式。"
                disabled={props.disabled}
                error={field.error()}
                {...inputProps()}
              />
            )}
          </Field>

          <Field of={configForm} path="zOrder">
            {(inputProps, field) => (
              <SelectField
                id="z-order"
                label="窗口层级"
                placeholder="选择窗口层级"
                disabled={props.disabled}
                error={field.error()}
                options={[
                  {
                    value: 'normal',
                    label: '普通',
                  },
                  {
                    value: 'top_most',
                    label: '置顶（在所有窗口之上）',
                  },
                  {
                    value: 'bottom_most',
                    label: '置底（贴在桌面上）',
                  },
                ]}
                {...inputProps()}
              />
            )}
          </Field>

          <Field of={configForm} path="shownInTaskbar">
            {(inputProps, field) => (
              <SwitchField
                id="shown-in-taskbar"
                label="在任务栏显示"
                disabled={props.disabled}
                error={field.error()}
                {...inputProps()}
              />
            )}
          </Field>

          <Field of={configForm} path="focused">
            {(inputProps, field) => (
              <SwitchField
                id="focused"
                label="启动时聚焦"
                disabled={props.disabled}
                error={field.error()}
                {...inputProps()}
              />
            )}
          </Field>

          <Field of={configForm} path="resizable">
            {(inputProps, field) => (
              <SwitchField
                id="resizable"
                label="可调整大小"
                disabled={props.disabled}
                error={field.error()}
                {...inputProps()}
              />
            )}
          </Field>

          <Field of={configForm} path="transparent">
            {(inputProps, field) => (
              <SwitchField
                id="transparent"
                label="透明"
                disabled={props.disabled}
                error={field.error()}
                {...inputProps()}
              />
            )}
          </Field>

          <WidgetCachingSubform
            value={configForm.value.caching}
            onChange={value => configForm.setFieldValue('caching', value)}
            disabled={props.disabled}
          />

          <h3 class="text-lg font-semibold">Shell 权限</h3>
          <small class="text-sm text-muted-foreground">
            配置允许该小组件执行的 shell 命令。
          </small>

          {configForm.value.privileges.shellCommands.map((_, index) => (
            <div class="flex gap-2 items-end">
              <div class="grid grid-cols-2 flex-1 gap-2">
                <Field
                  of={configForm}
                  path={`privileges.shellCommands.${index}.program`}
                >
                  {(inputProps, field) => (
                    <TextField
                      id={`privilege-program-${index}`}
                      label="程序"
                      placeholder="程序名或完整路径"
                      disabled={props.disabled}
                      error={field.error()}
                      {...inputProps()}
                    />
                  )}
                </Field>

                <Field
                  of={configForm}
                  path={`privileges.shellCommands.${index}.argsRegex`}
                >
                  {(inputProps, field) => (
                    <TextField
                      id={`privilege-args-${index}`}
                      label="参数正则（用 .* 表示全部允许）"
                      placeholder="允许的参数的正则表达式"
                      disabled={props.disabled}
                      error={field.error()}
                      {...inputProps()}
                    />
                  )}
                </Field>
              </div>

              <Tooltip openDelay={0} closeDelay={0}>
                <TooltipTrigger
                  as={(props: any) => (
                    <Button
                      {...props}
                      variant="secondary"
                      size="icon"
                      disabled={props.disabled}
                      onClick={() => deleteShellCommand(index)}
                    >
                      <IconTrash class="size-4" />
                    </Button>
                  )}
                />
                <TooltipContent>删除 shell 命令</TooltipContent>
              </Tooltip>
            </div>
          ))}

          <Button
            class="block"
            variant="outline"
            disabled={props.disabled}
            onClick={addNewShellCommand}
          >
            添加允许的 shell 命令 +
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle class="text-lg font-semibold">预设</CardTitle>
        </CardHeader>

        <CardContent class="space-y-4">
          {configForm.value.presets.map((_, index) => (
            <div class="border p-4 rounded-md space-y-2">
              <div class="flex justify-between">
                <Field of={configForm} path={`presets.${index}.name`}>
                  {(inputProps, field) => (
                    <TextField
                      id={`name-${index}`}
                      label="预设名称"
                      error={field.error()}
                      disabled={props.disabled}
                      {...inputProps()}
                    />
                  )}
                </Field>

                <Tooltip openDelay={0} closeDelay={0}>
                  <TooltipTrigger
                    as={(props: any) => (
                      <Button
                        {...props}
                        variant="secondary"
                        size="icon"
                        onClick={() => deletePreset(index)}
                      >
                        <IconTrash class="size-4" />
                      </Button>
                    )}
                  />
                  <TooltipContent>删除预设</TooltipContent>
                </Tooltip>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
                <Field of={configForm} path={`presets.${index}.anchor`}>
                  {(inputProps, field) => (
                    <SelectField
                      id={`anchor-${index}`}
                      label="锚点"
                      error={field.error()}
                      disabled={props.disabled}
                      options={
                        [
                          { value: 'top_left', label: '左上' },
                          { value: 'top_center', label: '上中' },
                          { value: 'top_right', label: '右上' },
                          { value: 'center_left', label: '中左' },
                          { value: 'center', label: '居中' },
                          { value: 'center_right', label: '中右' },
                          { value: 'bottom_left', label: '左下' },
                          {
                            value: 'bottom_center',
                            label: '下中',
                          },
                          { value: 'bottom_right', label: '右下' },
                        ] as const
                      }
                      {...inputProps()}
                      onChange={(value: any) => {
                        batch(() => {
                          inputProps().onChange(value);

                          // Dock edges depend on the anchor point. Change
                          // to first valid edge for given anchor point.
                          if (
                            configForm.value.presets[index].dockToEdge
                              .edge !== null
                          ) {
                            configForm.setFieldValue(
                              `presets.${index}.dockToEdge.edge`,
                              anchorToEdges(value)[0] ?? null,
                            );
                          }
                        });
                      }}
                    />
                  )}
                </Field>

                <Field
                  of={configForm}
                  path={`presets.${index}.monitorSelection.type`}
                >
                  {(inputProps, field) => (
                    <SelectField
                      id={`monitor-${index}`}
                      label="目标显示器"
                      error={field.error()}
                      disabled={props.disabled}
                      options={
                        [
                          { value: 'primary', label: '主显示器' },
                          { value: 'secondary', label: '副显示器' },
                          { value: 'all', label: '全部' },
                        ] as const
                      }
                      {...inputProps()}
                    />
                  )}
                </Field>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
                {/* TODO: Change to px/percent input. */}
                <Field of={configForm} path={`presets.${index}.offsetX`}>
                  {(inputProps, field) => (
                    <TextField
                      id={`offset-x-${index}`}
                      label="X 偏移"
                      error={field.error()}
                      disabled={props.disabled}
                      {...inputProps()}
                    />
                  )}
                </Field>

                {/* TODO: Change to px/percent input. */}
                <Field of={configForm} path={`presets.${index}.offsetY`}>
                  {(inputProps, field) => (
                    <TextField
                      id={`offset-y-${index}`}
                      label="Y 偏移"
                      error={field.error()}
                      disabled={props.disabled}
                      {...inputProps()}
                    />
                  )}
                </Field>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
                {/* TODO: Change to px/percent input. */}
                <Field of={configForm} path={`presets.${index}.width`}>
                  {(inputProps, field) => (
                    <TextField
                      id={`width-${index}`}
                      label="宽度"
                      error={field.error()}
                      disabled={props.disabled}
                      {...inputProps()}
                    />
                  )}
                </Field>

                {/* TODO: Change to px/percent input. */}
                <Field of={configForm} path={`presets.${index}.height`}>
                  {(inputProps, field) => (
                    <TextField
                      id={`height-${index}`}
                      label="高度"
                      error={field.error()}
                      disabled={props.disabled}
                      {...inputProps()}
                    />
                  )}
                </Field>
              </div>

              <div class="flex justify-between">
                <Field
                  of={configForm}
                  path={`presets.${index}.dockToEdge.enabled`}
                >
                  {(inputProps, field) => (
                    <SwitchField
                      id={`dock-enabled-${index}`}
                      class="flex flex-wrap items-center gap-x-4 [&>:last-child]:w-full"
                      label="吸附到边缘（仅 Windows）"
                      description="是否将小组件吸附到显示器边缘，并为其预留屏幕空间。"
                      error={field.error()}
                      disabled={props.disabled}
                      {...inputProps()}
                    />
                  )}
                </Field>

                <Show
                  when={
                    configForm.value.presets[index].dockToEdge.enabled &&
                    configForm.value.presets[index].anchor === 'center'
                  }
                >
                  <Tooltip openDelay={0} closeDelay={0}>
                    <TooltipTrigger
                      as={(props: any) => (
                        <IconAlertTriangle
                          class="size-5 shrink-0"
                          {...props}
                        />
                      )}
                    />
                    <TooltipContent>
                      锚点居中时，吸附到边缘不起作用。
                    </TooltipContent>
                  </Tooltip>
                </Show>
              </div>

              {configForm.value.presets[index].dockToEdge.enabled &&
                configForm.value.presets[index].anchor !== 'center' && (
                  <>
                    <Field
                      of={configForm}
                      path={`presets.${index}.dockToEdge.edge`}
                    >
                      {(inputProps, field) => (
                        <>
                          <SwitchField
                            id={`dock-edge-switch-${index}`}
                            label="吸附到最近的检测边缘"
                            class="flex items-center gap-x-4"
                            error={field.error()}
                            disabled={props.disabled}
                            onBlur={() => inputProps().onBlur()}
                            onChange={enabled =>
                              inputProps().onChange(
                                enabled
                                  ? null
                                  : anchorToEdges(
                                      configForm.value.presets[index]
                                        .anchor,
                                    )[0] ?? null,
                              )
                            }
                            value={inputProps().value === null}
                          />

                          <Show when={inputProps().value}>
                            <SelectField
                              id={`dock-edge-dropdown-${index}`}
                              label="边缘"
                              disabled={props.disabled}
                              options={(
                                [
                                  { value: 'top', label: '上' },
                                  { value: 'bottom', label: '下' },
                                  { value: 'left', label: '左' },
                                  { value: 'right', label: '右' },
                                ] as const
                              ).filter(opt =>
                                anchorToEdges(
                                  configForm.value.presets[index].anchor,
                                ).includes(opt.value),
                              )}
                              {...inputProps()}
                            />
                          </Show>
                        </>
                      )}
                    </Field>

                    {/* TODO: Change to px/percent input. */}
                    <Field
                      of={configForm}
                      path={`presets.${index}.dockToEdge.windowMargin`}
                    >
                      {(inputProps, field) => (
                        <TextField
                          id={`dock-margin-${index}`}
                          label="窗口后边距"
                          description="小组件窗口之后预留的边距，可为正数或负数。"
                          error={field.error()}
                          disabled={props.disabled}
                          {...inputProps()}
                        />
                      )}
                    </Field>
                  </>
                )}
            </div>
          ))}

          <Button
            onClick={addNewPreset}
            class="w-full"
            disabled={props.disabled}
          >
            添加新预设 +
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
