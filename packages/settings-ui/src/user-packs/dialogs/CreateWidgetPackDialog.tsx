import {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Dialog,
  TextField,
  Button,
} from '@glzr/components';
import { createForm, Field } from 'smorf';
import { configSchemas } from 'zebar';
import { z } from 'zod';

import { CreateWidgetPackArgs } from '~/common';

const formSchema = z.object({
  name: configSchemas.name,
  description: z.string(),
});

export type CreateWidgetPackDialogFormData = z.infer<typeof formSchema>;

export interface CreateWidgetPackDialogProps {
  onSubmit: (args: CreateWidgetPackArgs) => void;
}

export function CreateWidgetPackDialog(
  props: CreateWidgetPackDialogProps,
) {
  const packForm = createForm<CreateWidgetPackDialogFormData>({
    name: '',
    description: '',
  });

  function onSubmit(e: Event) {
    if (!packForm.isDirty() || packForm.hasError()) {
      e.preventDefault();
      return;
    }

    props.onSubmit({
      ...packForm.value,
      version: '0.0.0',
      tags: [],
      repositoryUrl: '',
    });
  }

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>创建组件包</DialogTitle>
        <DialogDescription>
          为新组件包输入名称。
        </DialogDescription>
      </DialogHeader>

      <Field of={packForm} path="name">
        {(inputProps, field) => (
          <TextField
            id="name"
            label="组件包名称"
            placeholder="my-widget-pack"
            error={field.error()}
            {...inputProps()}
          />
        )}
      </Field>

      <Field of={packForm} path="description">
        {(inputProps, field) => (
          <TextField
            id="description"
            label="描述（可选）"
            placeholder="一套精美的小组件…"
            error={field.error()}
            {...inputProps()}
          />
        )}
      </Field>

      <DialogFooter>
        <Dialog.CloseButton>
          <Button variant="outline">取消</Button>
        </Dialog.CloseButton>

        <Dialog.CloseButton onClick={onSubmit}>
          <Button>创建</Button>
        </Dialog.CloseButton>
      </DialogFooter>
    </DialogContent>
  );
}
