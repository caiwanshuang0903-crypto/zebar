import {
  Button,
  Dialog,
  DialogTrigger,
  Card,
  CardContent,
  Table,
  TableHead,
  TableHeader,
  TableRow,
  TableBody,
  TableCell,
  AlertDialogTrigger,
  AlertDialog,
} from '@glzr/components';
import { useNavigate, useParams } from '@solidjs/router';
import { IconPlus, IconTrash } from '@tabler/icons-solidjs';
import { createMemo, Show } from 'solid-js';

import { AppBreadcrumbs, useUserPacks } from '~/common';
import { CreateWidgetDialog, DeleteWidgetDialog } from './dialogs';
import { WidgetPackForm } from './WidgetPackForm';

export function WidgetPackPage() {
  const params = useParams();
  const navigate = useNavigate();
  const userPacks = useUserPacks();

  const selectedPack = createMemo(() =>
    userPacks.allPacks()?.find(pack => pack.id === params.packId),
  );

  const isMarketplacePack = createMemo(
    () => selectedPack()?.type === 'marketplace',
  );

  return (
    <div class="container mx-auto pt-3.5 pb-32">
      <Show when={selectedPack()}>
        <AppBreadcrumbs
          entries={[
            {
              href: `/packs/${selectedPack().id}`,
              content: selectedPack().id,
            },
          ]}
        />

        <h1 class="text-3xl font-bold mb-4">组件包</h1>

        <WidgetPackForm
          pack={selectedPack()}
          onChange={form => {
            if (form.isDirty() && !form.hasError()) {
              userPacks.updatePack(selectedPack().id, {
                ...selectedPack(),
                ...form.value,
              });
            }
          }}
          disabled={isMarketplacePack()}
        />

        <Card>
          <CardContent class="pt-6">
            <div class="flex justify-between items-center mb-4">
              <h2 class="text-xl font-semibold">小组件</h2>

              <Dialog>
                <DialogTrigger>
                  <Button variant="outline" disabled={isMarketplacePack()}>
                    <IconPlus class="mr-2 h-4 w-4" />
                    添加小组件
                  </Button>
                </DialogTrigger>
                <CreateWidgetDialog
                  packId={selectedPack().id}
                  onSubmit={userPacks.createWidget}
                />
              </Dialog>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>名称</TableHead>
                  <TableHead>HTML 路径</TableHead>
                  <TableHead class="w-[100px]">操作</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {selectedPack()?.widgets.map(config => (
                  <TableRow
                    class="cursor-pointer"
                    onClick={() =>
                      navigate(
                        `/packs/${selectedPack().id}/${config.name}`,
                      )
                    }
                  >
                    <TableCell>{config.name}</TableCell>
                    <TableCell>{config.htmlPath}</TableCell>
                    <TableCell onClick={e => e.stopPropagation()}>
                      <AlertDialog>
                        <AlertDialogTrigger disabled={isMarketplacePack()}>
                          <Button
                            variant="outline"
                            size="icon"
                            class="text-red-500 hover:text-red-600"
                            disabled={isMarketplacePack()}
                          >
                            <IconTrash class="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <DeleteWidgetDialog
                          widget={config}
                          onDelete={() =>
                            userPacks.deleteWidget(
                              selectedPack().id,
                              config.name,
                            )
                          }
                        />
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))}

                {selectedPack()?.widgets.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={3}
                      class="text-center text-muted-foreground"
                    >
                      尚未添加小组件
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </Show>
    </div>
  );
}
