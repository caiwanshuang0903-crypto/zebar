import {
  Button,
  DialogFooter,
  DialogHeader,
  DialogContent,
  Dialog,
  DialogTitle,
  DialogDescription,
} from '@glzr/components';
import { FormState } from 'smorf';
import { createSignal } from 'solid-js';

import { CreateWidgetArgs } from '~/common';
import { CreateWidgetForm } from '../CreateWidgetForm';

export type CreateWidgetDialogProps = {
  packId: string;
  onSubmit: (widget: CreateWidgetArgs) => void;
};

export function CreateWidgetDialog(props: CreateWidgetDialogProps) {
  const [form, setForm] = createSignal<FormState<CreateWidgetArgs> | null>(
    null,
  );

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>添加新小组件</DialogTitle>
        <DialogDescription>
          在此组件包中创建一个新小组件。
        </DialogDescription>
      </DialogHeader>

      <div class="py-4">
        <CreateWidgetForm onChange={setForm} />
      </div>

      <DialogFooter>
        <Dialog.CloseButton>
          <Button variant="outline">取消</Button>
        </Dialog.CloseButton>

        <Dialog.CloseButton
          onClick={() =>
            props.onSubmit({ ...form()?.value, packId: props.packId })
          }
        >
          <Button disabled={!form()?.value.name.trim()}>
            创建小组件
          </Button>
        </Dialog.CloseButton>
      </DialogFooter>
    </DialogContent>
  );
}
