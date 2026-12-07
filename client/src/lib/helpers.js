/**
 * General-purpose helpers for DevNest Academy client.
 */

/**
 * Conditionally join CSS class names, filtering out falsy values.
 * @param  {...(string|false|null|undefined)} classes
 * @returns {string}
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

/**
 * Format a date to a localized Arabic string.
 * @param {string|Date} date
 * @param {Intl.DateTimeFormatOptions} options
 * @returns {string}
 */
export function formatDate(date, options = {}) {
  return new Intl.DateTimeFormat('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...options,
  }).format(new Date(date));
}

/**
 * Format a date to a relative time string (e.g., "منذ 5 دقائق").
 * @param {string|Date} date
 * @returns {string}
 */
export function formatRelativeTime(date) {
  const rtf = new Intl.RelativeTimeFormat('ar-EG', { numeric: 'auto' });
  const diff = Date.now() - new Date(date).getTime();
  const seconds = Math.floor(diff / 1000);

  if (seconds < 60) return rtf.format(-seconds, 'second');
  if (seconds < 3600) return rtf.format(-Math.floor(seconds / 60), 'minute');
  if (seconds < 86400) return rtf.format(-Math.floor(seconds / 3600), 'hour');
  return rtf.format(-Math.floor(seconds / 86400), 'day');
}

/**
 * Truncate text with ellipsis.
 * @param {string} text
 * @param {number} maxLength
 * @returns {string}
 */
export function truncate(text, maxLength = 100) {
  if (!text || text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + '...';
}

/**
 * Split mixed Arabic + trailing English parenthetical title so the English part
 * can be safely isolated inside <bdi dir="ltr"> without flipping parentheses on wrap.
 * @param {string} title
 * @returns {{ main: string, paren: string|null }}
 */
export function splitBidiTitle(title = '') {
  if (!title) return { main: '', paren: null };
  const match = title.match(/^(.*?)\s*(\([^)]*[A-Za-z][^)]*\))\s*$/);
  if (!match) return { main: title, paren: null };
  return {
    main: match[1].trim(),
    paren: match[2],
  };
}

/** Short Arabic + track labels for compact selectors & badges */
export const TRACK_SHORT_LABELS = {
  'frontend-development': 'الواجهات الأمامية (Front-End)',
  'backend-development': 'الأنظمة الخلفية (Back-End)',
  'fullstack-development': 'الويب المتكامل (Full-Stack)',
  'ai-machine-learning': 'الذكاء الاصطناعي (AI & ML)',
  'data-analysis': 'تحليل البيانات (Data Analysis)',
  'software-testing-qa': 'اختبار الجودة (QA Testing)',
};

export function getTrackShortTitle(course) {
  if (!course) return '';
  return TRACK_SHORT_LABELS[course.slug] || splitBidiTitle(course.title || '').main;
}

/**
 * Resolve default portal home path based on authenticated user role.
 * @param {'admin' | 'instructor' | 'student'} role
 * @returns {string}
 */
export function getHomePathForRole(role) {
  switch (role) {
    case 'admin':
      return '/admin';
    case 'instructor':
      return '/instructor';
    default:
      return '/student';
  }
}
