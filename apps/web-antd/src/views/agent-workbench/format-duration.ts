export function formatDuration(seconds: number) {
  if (seconds >= 3600) return `${(seconds / 3600).toFixed(1)} 小时`;
  const minutes = Math.round(seconds / 6) / 10;
  return `${minutes} 分钟`;
}
