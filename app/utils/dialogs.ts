import { Dialogs } from '@nativescript/core';

export function toUserMessage(error: unknown, fallback = 'Произошла ошибка'): string {
  if (!error) return fallback;
  if (typeof error === 'string') return error;
  if (error instanceof Error && error.message) return error.message;

  const anyError = error as any;
  if (typeof anyError?.message === 'string') return anyError.message;
  if (typeof anyError?.detail === 'string') return anyError.detail;

  try {
    return JSON.stringify(error);
  } catch {
    return fallback;
  }
}

export async function showError(message: unknown): Promise<void> {
  await Dialogs.alert({
    title: 'NeAvito',
    message: toUserMessage(message, 'Ошибка'),
    okButtonText: 'OK',
  });
}

export async function showInfo(message: string): Promise<void> {
  await Dialogs.alert({
    title: 'NeAvito',
    message,
    okButtonText: 'OK',
  });
}

export async function askCurrentPassword(): Promise<string | null> {
  const result = await Dialogs.prompt({
    title: 'Смена пароля',
    message: 'Введи текущий пароль',
    okButtonText: 'Продолжить',
    cancelButtonText: 'Отмена',
    inputType: 'password',
    defaultText: '',
  });

  if (!result.result) {
    return null;
  }

  return result.text.trim() || null;
}

export async function confirmAction(message: string): Promise<boolean> {
  return Dialogs.confirm({
    title: 'NeAvito',
    message,
    okButtonText: 'Да',
    cancelButtonText: 'Нет',
  });
}
