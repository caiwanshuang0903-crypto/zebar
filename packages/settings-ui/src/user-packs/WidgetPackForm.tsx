import {
  Card,
  CardContent,
  TextField,
  ChipField,
  FormField,
  toaster,
} from '@glzr/components';
import { join, sep } from '@tauri-apps/api/path';
import { createForm, Field, FormState } from 'smorf';
import { createEffect, createResource, on } from 'solid-js';
import { configSchemas, type WidgetPack } from 'zebar';
import * as z from 'zod';

import { ImageSelector } from '~/common';

export type WidgetPackFormData = Omit<
  z.infer<typeof configSchemas.widgetPack>,
  'widgets'
>;

export interface WidgetPackFormProps {
  pack: WidgetPack;
  disabled?: boolean;
  onChange?: (form: FormState<WidgetPackFormData>) => void;
}

export function WidgetPackForm(props: WidgetPackFormProps) {
  const form = createForm<WidgetPackFormData>(
    {
      name: '',
      description: '',
      version: '0.0.0',
      tags: [],
      previewImages: [],
      repositoryUrl: '',
    },
    { schema: configSchemas.widgetPack },
  );

  const [imagePaths] = createResource(
    () => form.getFieldValue('previewImages'),
    async images => {
      return Promise.all(
        images.map(image => join(props.pack.directoryPath, image)),
      );
    },
  );

  // Update the form values when the pack is different.
  createEffect(
    on(
      () => props.pack.id,
      (id, prevId) => {
        if (id !== prevId) {
          form.unsetDirty();
          form.unsetTouched();
          form.setValue({
            name: props.pack.name,
            version: props.pack.version,
            description: props.pack.description,
            tags: props.pack.tags,
            previewImages: props.pack.previewImages,
            repositoryUrl: props.pack.repositoryUrl,
          });
        }
      },
    ),
  );

  // Broadcast the form changes to the parent.
  createEffect(
    on(
      () => form.value,
      () => props.onChange?.(form),
    ),
  );

  async function onImageChange(images: string[]) {
    const pathPrefix = props.pack.directoryPath + sep();

    // Filter out images that are not within the pack directory.
    const validImages = images
      .filter(image => image.startsWith(pathPrefix))
      .map(image => image.replace(pathPrefix, ''));

    // Check if any images were outside the pack directory.
    if (validImages.length !== images.length) {
      toaster.show({
        title:
          '部分图片不在组件包目录内，已忽略。',
        description: `已忽略 ${images.length - validImages.length} 张图片。`,
        variant: 'destructive',
      });
    }

    form.setFieldValue('previewImages', validImages);
  }

  return (
    <form class="space-y-8 mb-4">
      <Card>
        <CardContent class="pt-6">
          <Field of={form} path="name">
            {(inputProps, field) => (
              <TextField
                label="名称"
                placeholder="我的组件包"
                disabled={props.disabled}
                error={field.error()}
                {...inputProps()}
              />
            )}
          </Field>

          <Field of={form} path="version">
            {(inputProps, field) => (
              <TextField
                label="版本"
                placeholder="0.0.0"
                description="发布到小组件市场时的版本号。"
                disabled={props.disabled}
                error={field.error()}
                {...inputProps()}
              />
            )}
          </Field>

          <Field of={form} path="description">
            {(inputProps, field) => (
              <TextField
                label="描述（可选）"
                placeholder="一套精美的小组件…"
                disabled={props.disabled}
                error={field.error()}
                {...inputProps()}
              />
            )}
          </Field>

          <Field of={form} path="tags">
            {(inputProps, field) => (
              <ChipField
                label="标签（可选）"
                placeholder="按回车添加标签…"
                disabled={props.disabled}
                error={field.error()}
                {...inputProps()}
              />
            )}
          </Field>

          <FormField
            label="预览图片"
            disabled={props.disabled}
            error={form.getFieldError('previewImages')}
          >
            <ImageSelector
              images={imagePaths() ?? []}
              cwd={props.pack.directoryPath}
              onChange={onImageChange}
              disabled={props.disabled}
            />
          </FormField>

          <Field of={form} path="repositoryUrl">
            {(inputProps, field) => (
              <TextField
                label="仓库 URL（可选）"
                description="存放该组件包的仓库地址。"
                disabled={props.disabled}
                error={field.error()}
                {...inputProps()}
              />
            )}
          </Field>
        </CardContent>
      </Card>
    </form>
  );
}
