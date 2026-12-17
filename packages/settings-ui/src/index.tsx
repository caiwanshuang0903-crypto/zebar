/* @refresh reload */
import './index.css';
import { HashRouter, Route } from '@solidjs/router';
import { render } from 'solid-js/web';
import * as z from 'zod';

// Translate zod's default validation messages into Chinese.
z.setErrorMap((issue, ctx) => {
  switch (issue.code) {
    case z.ZodIssueCode.invalid_type:
      if (issue.received === 'undefined') {
        return { message: '此项必填。' };
      }
      return {
        message: `类型无效：期望 ${issue.expected}，实际为 ${issue.received}。`,
      };
    case z.ZodIssueCode.invalid_string:
      if (issue.validation === 'url') {
        return { message: '请输入有效的 URL。' };
      }
      if (issue.validation === 'regex') {
        return { message: '格式不正确。' };
      }
      return { message: '字符串格式不正确。' };
    case z.ZodIssueCode.invalid_enum_value:
      return { message: '请选择有效选项。' };
    case z.ZodIssueCode.too_small:
      return {
        message:
          issue.type === 'string'
            ? `至少需要 ${issue.minimum} 个字符。`
            : `数值不能小于 ${issue.minimum}。`,
      };
    case z.ZodIssueCode.too_big:
      return {
        message:
          issue.type === 'string'
            ? `不能超过 ${issue.maximum} 个字符。`
            : `数值不能大于 ${issue.maximum}。`,
      };
    default:
      return { message: ctx.defaultError };
  }
});

import {
  ApiClientProvider,
  AppLayout,
  MarketplacePacksProvider,
  UserPacksProvider,
  WidgetPreviewProvider,
} from './common';
import { MarketplacePage, MarketplacePackPage } from './marketplace';
import { WidgetPage, WidgetPacksPage, WidgetPackPage } from './user-packs';

render(
  () => (
    <ApiClientProvider apiBaseUrl={import.meta.env.VITE_API_URL}>
      <UserPacksProvider>
        <MarketplacePacksProvider>
          <WidgetPreviewProvider>
            <HashRouter root={AppLayout}>
              <Route path="/" component={WidgetPacksPage} />
              <Route path="/packs/:packId" component={WidgetPackPage} />
              <Route
                path="/packs/:packId/:widgetName"
                component={WidgetPage}
              />
              <Route path="/marketplace" component={MarketplacePage} />
              <Route
                path="/marketplace/packs/:id"
                component={MarketplacePackPage}
              />
            </HashRouter>
          </WidgetPreviewProvider>
        </MarketplacePacksProvider>
      </UserPacksProvider>
    </ApiClientProvider>
  ),
  document.getElementById('root')!,
);
