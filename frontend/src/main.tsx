import React from 'react';
import ReactDOM from 'react-dom/client';
import { App as AntApp, ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';
import enUS from 'antd/locale/en_US';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import dayjs from 'dayjs';
import 'dayjs/locale/vi';
import App from './app/App';
import { workspaceTheme } from './app/workspaceTheme';
import { I18nProvider, useI18n } from './shared/i18n/I18nContext';
import './index.css';
import './app/workspace.css';
import './shared/list/list.css';

dayjs.locale('vi');

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function ThemedRoot() {
  const { locale } = useI18n();
  return (
    <ConfigProvider
      locale={locale === 'en' ? enUS : viVN}
      theme={workspaceTheme}
    >
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AntApp component={false}><App /></AntApp>
        </BrowserRouter>
      </QueryClientProvider>
    </ConfigProvider>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <I18nProvider>
      <ThemedRoot />
    </I18nProvider>
  </React.StrictMode>,
);


