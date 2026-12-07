/**
 * Security utilities for escaping regex patterns (ReDoS prevention)
 * and neutralizing spreadsheet formula injection in CSV exports.
 */

/**
 * Escape special regular-expression characters from user input
 * and bound length to mitigate ReDoS attacks.
 *
 * @param {string} input
 * @param {number} [maxLen=80]
 * @returns {string}
 */
const escapeRegex = (input = '', maxLen = 80) => {
  const safe = String(input).trim().slice(0, maxLen);
  return safe.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

/**
 * Sanitize a single CSV cell against CSV / Excel Formula Injection
 * (cells starting with =, +, -, @, tab, or CR are prefixed with a quote).
 *
 * @param {unknown} value
 * @returns {string}
 */
const sanitizeCsvCell = (value = '') => {
  let str = String(value ?? '').replace(/\r\n|\r|\n/g, ' ');
  if (/^[=+\-@\t]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
};

module.exports = {
  escapeRegex,
  sanitizeCsvCell,
};
