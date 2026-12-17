import {
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogClose,
  AlertDialogAction,
} from '@glzr/components';
import { WidgetConfig } from 'zebar';

export interface DeleteWidgetDialogProps {
  widget: WidgetConfig;
  onDelete: () => void;
}

export function DeleteWidgetDialog(props: DeleteWidgetDialogProps) {
  return (
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>删除小组件</AlertDialogTitle>
        <AlertDialogDescription class="space-y-2">
          <p>确定要删除「{props.widget.name}」吗？</p>
          <p>
            这会把该小组件从 <code>zpack.json</code> 文件中移除，其他文件不受影响。
          </p>
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogClose>取消</AlertDialogClose>
        <AlertDialogAction
          onClick={() => props.onDelete()}
          class="bg-red-500 hover:bg-red-600"
        >
          删除
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  );
}
