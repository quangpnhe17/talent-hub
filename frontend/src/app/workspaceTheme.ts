import type { ThemeConfig } from 'antd';

export const workspaceTheme: ThemeConfig = {
  token: {
    colorPrimary: '#0754f7',
    colorInfo: '#0754f7',
    colorSuccess: '#148346',
    colorWarning: '#a8560a',
    colorError: '#b91c1c',
    borderRadius: 8,
    colorBgLayout: '#f8f9fc',
    colorBorder: '#d8e1ef',
    colorBorderSecondary: '#e1e8f4',
    colorText: '#101a30',
    colorTextSecondary: '#475569',
    colorTextDescription: '#64748b',
    colorTextPlaceholder: '#64748b',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    fontSize: 14,
    controlHeight: 38,
    controlHeightLG: 46,
  },
  components: {
    Table: { cellPaddingBlockSM: 8, cellPaddingInlineSM: 12, headerBg: '#edf2f8', borderColor: '#dfe6f1', headerSplitColor: '#dfe6f1', rowHoverBg: '#f4f8fe', headerColor: '#1f2d46' },
    Card: { paddingLG: 20, headerFontSize: 16, borderRadiusLG: 13 },
    Button: { fontWeight: 600 },
    Modal: { titleFontSize: 19, borderRadiusLG: 14 },
  },
};
