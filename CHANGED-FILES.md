# Zebar 中文汉化 — 改动清单

基准：glzr-io/zebar main（浅克隆于 2026-12-17）。本目录 `~/workspace/zebar-zh/` 为改动后的完整仓库文件集（无 .git、无 node_modules、无 dist 构建产物）。

## 推送时需要包含的文件（相对仓库根目录）

### 翻译 — 设置界面（packages/settings-ui）

| 文件 | 改动 |
|---|---|
| `packages/settings-ui/index.html` | 页面标题「Zebar 设置」、lang=zh-CN、noscript 文案 |
| `packages/settings-ui/src/index.tsx` | 新增 zod 默认校验文案的中文 errorMap（必填/URL/格式/长度等） |
| `packages/settings-ui/src/common/layout/Sidebar.tsx` | 侧边栏：我的小组件、小组件市场、已下载的组件包、自定义组件包、主页提示、logo alt |
| `packages/settings-ui/src/common/layout/PreviewBar.tsx` | 预览条：正在预览、停止预览 |
| `packages/settings-ui/src/common/input/ImageSelector.tsx` | 图片选择器：未选择预览图片、添加图片、文件对话框过滤器名、预览图 alt |
| `packages/settings-ui/src/marketplace/MarketplacePage.tsx` | 市场列表页：标题、搜索框、加载失败、空状态、预览/安装、安装成功提示 |
| `packages/settings-ui/src/marketplace/MarketplacePackPage.tsx` | 市场详情页：作者/发布于、安装/预览按钮、仓库、标签、说明/包含的小组件/版本页签、日期按 zh-CN 显示 |
| `packages/settings-ui/src/user-packs/WidgetPacksPage.tsx` | 我的小组件页：新建组件包、提交到小组件市场、已下载/自定义页签 |
| `packages/settings-ui/src/user-packs/WidgetPackCard.tsx` | 组件包卡片：作者、小组件数 |
| `packages/settings-ui/src/user-packs/WidgetPackPage.tsx` | 组件包页：小组件列表、添加小组件、表头、空状态 |
| `packages/settings-ui/src/user-packs/WidgetPage.tsx` | 小组件页底部操作条：已打开计数、打开/关闭预设、无预设 |
| `packages/settings-ui/src/user-packs/WidgetPackForm.tsx` | 组件包表单：名称/版本/描述/标签/预览图片/仓库 URL 及说明、图片忽略提示 |
| `packages/settings-ui/src/user-packs/WidgetConfigForm.tsx` | 小组件设置表单：窗口层级、任务栏/聚焦/可调大小/透明、Shell 权限、预设（锚点/显示器/偏移/宽高/吸附边缘）全部文案 |
| `packages/settings-ui/src/user-packs/CreateWidgetForm.tsx` | 新建小组件表单：小组件名称、模板 |
| `packages/settings-ui/src/user-packs/WidgetCachingSubform.tsx` | 缓存设置：默认缓存时长、缓存规则、时长选项（1 小时/1 天/1 周/自定义/不缓存） |
| `packages/settings-ui/src/user-packs/dialogs/CreateWidgetDialog.tsx` | 添加新小组件对话框 |
| `packages/settings-ui/src/user-packs/dialogs/CreateWidgetPackDialog.tsx` | 创建组件包对话框 |
| `packages/settings-ui/src/user-packs/dialogs/DeleteWidgetDialog.tsx` | 删除小组件确认框 |
| `packages/settings-ui/src/user-packs/dialogs/DeleteWidgetPackDialog.tsx` | 删除组件包确认框 |

未改动的 tsx（无用户可见英文）：`common/Markdown.tsx`、`common/make-provider.tsx`、`common/layout/AppLayout.tsx`、`common/layout/AppBreadcrumbs.tsx`、`common/layout/SidebarItem.tsx`、`common/layout/WidgetPackSidebarItem.tsx`、`common/desktop/MarketplacePacksContext.tsx`、`common/desktop/UserPacksContext.tsx`、`common/desktop/WidgetPreviewContext.tsx`。市场里第三方组件包的名称/描述/标签来自 API 数据，不在代码内，仍为原文。

### 翻译 — 校验文案与托盘

| 文件 | 改动 |
|---|---|
| `packages/client-api/src/config/config-schemas.ts` | zod 自定义校验文案译中文（名称长度/字符集、版本号、HTML 路径、描述/标签/预览图限制、长度格式） |
| `packages/desktop/src/sys_tray.rs` | 托盘菜单：打开设置、浏览小组件…、清空缓存并重新加载配置、退出、小组件包/组件包设置/小组件设置/开机自启、运行「预设名」；设置窗口标题「设置 - Zebar」 |

### 组件库读屏标签（pnpm patch）

| 文件 | 改动 |
|---|---|
| `patches/@glzr__components@1.2.0.patch` | 新增：@glzr/components 内 SVG 读屏标题（Close/Checked/Arrow/Checkbox/Radio/More）译中文 |
| `package.json` | pnpm 自动写入 `pnpm.patchedDependencies`（并移除空 dependencies） |
| `pnpm-lock.yaml` | pnpm 自动更新 patch hash |

### 构建流程

| 文件 | 改动 |
|---|---|
| `.github/workflows/build.yaml` | ① matrix 只保留 macos-latest（universal-apple-darwin）；② job 加 `permissions: contents: write`；③ Upload bundle 后新增 Publish to GitHub Release 步骤（softprops/action-gh-release@v2，tag_name=zh-build，files=tmp/*）。无证书时 --no-sign 的原有逻辑不变 |

## 不需要推送

- `packages/settings-ui/dist/`、`packages/client-api/dist/`、`node_modules/`：构建产物，Actions 会自行 `pnpm i` 并构建（已从本目录清除）。
- 本清单 `CHANGED-FILES.md` 本身（在仓库根目录，推送时可不带，或带上作说明均可）。

## 本地验证记录（2026-12-17）

- `pnpm i`（pnpm 9.4.0）成功，patch 正常应用。
- `pnpm run --filter zebar build` 成功（tsup + DTS）。
- `pnpm run --filter @zebar/settings-ui build` 成功：6293 modules transformed，dist 正常产出；产物 JS 中检出中文文案（我的小组件/小组件市场/已下载的组件包/组件包安装成功/小组件设置/吸附到边缘/此项必填/关闭等），dist/index.html 标题为「Zebar 设置」、lang=zh-CN。
- `tsc --noEmit` 仍有上游既有报错（@kobalte .d.ts 与 4 个源文件的类型问题，均与本次字符串改动无关，改动前即存在）；上游 CI 以 vite build 为准，build 通过。
- build.yaml 经 PyYAML 解析校验通过。
- sys_tray.rs 仅替换字符串字面量，format! 占位符保持不变；本地无 Rust 工具链，未做 cargo check，靠 Actions 构建兜底。
