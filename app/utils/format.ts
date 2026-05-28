export function formatPrice(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  try {
    return `${new Intl.NumberFormat('ru-RU').format(value)} ₽`;
  } catch {
    return `${value} ₽`;
  }
}

export function formatDate(value?: string | null): string {
  if (!value) return 'Дата не указана';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  try {
    return new Intl.DateTimeFormat('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toLocaleDateString();
  }
}

export function formatTime(value?: string | null): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return `${date.getHours()}:${date.getMinutes()}`;
  }
}

export function userName(name?: string | null, fallback = 'Пользователь'): string {
  return (name || '').trim() || fallback;
}

export function initials(name?: string | null): string {
  const value = userName(name, 'П').trim();
  return value.slice(0, 1).toUpperCase();
}
