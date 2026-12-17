import { z } from 'zod';

const length = z
  .string()
  .regex(
    /^([+-]?\d+(?:\.\d+)?)(%|px)?$/,
    "长度值无效，格式应为 '10px' 或 '10%'。",
  );

const name = z
  .string()
  .min(2, '名称至少需要 2 个字符。')
  .max(28, '名称不能超过 28 个字符。')
  .regex(
    /^[a-z0-9][a-z0-9-_]*$/,
    '只能使用小写字母、数字以及 - 和 _ 字符。',
  );

const version = z
  .string()
  .regex(
    /^[0-9]{1,4}\.[0-9]{1,4}\.[0-9]{1,4}$/,
    '版本号格式应为 "x.y.z"（例如 "1.0.0"）。',
  );

const widget = z.object({
  name,
  htmlPath: z.string().refine(path => path.endsWith('.html'), {
    message:
      '必须是有效的 HTML 文件路径（例如 "path/to/widget.html"）。',
  }),
  zOrder: z.enum(['normal', 'top_most', 'bottom_most']),
  shownInTaskbar: z.boolean(),
  focused: z.boolean(),
  resizable: z.boolean(),
  transparent: z.boolean(),
  includeFiles: z.array(z.string()).default([]),
  caching: z.object({
    defaultDuration: z.number(),
    rules: z.array(
      z.object({
        urlRegex: z.string(),
        duration: z.number(),
      }),
    ),
  }),
  privileges: z.object({
    shellCommands: z.array(
      z.object({
        program: z.string(),
        argsRegex: z.string(),
      }),
    ),
  }),
  presets: z.array(
    z.object({
      name: z.string(),
      anchor: z.enum([
        'top_left',
        'top_center',
        'top_right',
        'center_left',
        'center',
        'center_right',
        'bottom_left',
        'bottom_center',
        'bottom_right',
      ]),
      offsetX: length,
      offsetY: length,
      width: length,
      height: length,
      monitorSelection: z.union([
        z.object({
          type: z.literal('all'),
        }),
        z.object({
          type: z.literal('primary'),
        }),
        z.object({
          type: z.literal('secondary'),
        }),
        z.object({
          type: z.literal('index'),
          match: z.number(),
        }),
        z.object({
          type: z.literal('name'),
          match: z.string(),
        }),
      ]),
      dockToEdge: z.object({
        enabled: z.boolean(),
        edge: z.enum(['top', 'right', 'bottom', 'left']).nullable(),
        windowMargin: z.string(),
      }),
    }),
  ),
});

const widgetPack = z.object({
  name,
  version,
  description: z
    .string()
    .max(1000, '描述不能超过 1000 个字符。'),
  tags: z.array(z.string()).max(10, '最多只能添加 10 个标签。'),
  previewImages: z
    .array(
      z
        .string()
        .refine(url => !url.startsWith('http'), {
          message: '预览图片必须是组件包内的文件。',
        })
        .refine(url => !url.includes(':\\') && !url.startsWith('/'), {
          message:
            '预览图片必须是相对路径（例如 "resources/preview.png"）',
        }),
    )
    .min(1, '至少需要一张预览图片。')
    .max(6, '最多只能添加 6 张预览图片。'),
  widgets: z.array(widget),
  repositoryUrl: z.string().url().or(z.literal('')),
});

export const configSchemas = {
  length,
  name,
  version,
  widget,
  widgetPack,
};
