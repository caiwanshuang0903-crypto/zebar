import {
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogClose,
  AlertDialogAction,
} from '@glzr/components';

import { WidgetPack } from '~/common';

export interface DeleteWidgetPackDialogProps {
  pack: WidgetPack;
  onDelete: (packId: string) => void;
}

export function DeleteWidgetPackDialog(
  props: DeleteWidgetPackDialogProps,
) {
  return (
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>删除组件包</AlertDialogTitle>
        <AlertDialogDescription>
          确定要删除「{props.pack.name}」吗？此操作无法撤销。
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogClose>取消</AlertDialogClose>
        <AlertDialogAction
          onClick={() => props.onDelete(props.pack.id)}
          class="bg-red-500 hover:bg-red-600"
        >
          删除
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  );
}
