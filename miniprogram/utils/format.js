function formatTime(dateStr) {
  if (!dateStr) return '';

  const now = Date.now();
  const date = new Date(dateStr.replace('T', ' ').replace('Z', ''));
  const diff = now - date.getTime();

  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diff < minute) return '刚刚';
  if (diff < hour) return Math.floor(diff / minute) + '分钟前';
  if (diff < day) return Math.floor(diff / hour) + '小时前';
  if (diff < 2 * day) return '昨天';

  const m = date.getMonth() + 1;
  const d = date.getDate();
  return m + '月' + d + '日';
}

module.exports = { formatTime };
