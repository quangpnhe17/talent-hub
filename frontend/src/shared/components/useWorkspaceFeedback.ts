import { App, type FormInstance } from 'antd';
import { ApiError } from '@/shared/api/http';
import { translate, translateApiError } from '@/shared/i18n/I18nContext';

export function useWorkspaceFeedback() {
  const { message, modal } = App.useApp();

  function handleApiFormError(error: unknown, form?: FormInstance) {
    if (error instanceof ApiError && error.status === 412) {
      message.warning(translate('COMMON.PRECONDITION_FAILED'));
      return;
    }
    if (error instanceof ApiError && form && error.errors) {
      form.setFields(Object.entries(error.errors).map(([name, messages]) => ({
        name: name.charAt(0).toLowerCase() + name.slice(1),
        errors: messages.map((text) => translate(text, text)),
      })));
    }
    message.error(error instanceof ApiError ? translateApiError(error) : translate('COMMON.UNEXPECTED_ERROR'));
  }

  return { message, modal, handleApiFormError };
}
