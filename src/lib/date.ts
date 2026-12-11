const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function formatDate(date: Date): string {
  return dateFormatter.format(date).replaceAll('/', '.');
}

export function archiveYear(date: Date): string {
  return formatDate(date).split('.')[0] ?? '';
}
