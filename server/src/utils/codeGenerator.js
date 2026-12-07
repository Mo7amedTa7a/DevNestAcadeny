const User = require('../modules/auth/auth.model');
const { TRACK_CODE_PREFIX } = require('./constants');

/**
 * Resolve short track prefix from course slug.
 *
 * @param {string} slug
 * @returns {string}
 */
const getTrackCodePrefix = (slug = '') => {
  if (TRACK_CODE_PREFIX[slug]) return TRACK_CODE_PREFIX[slug];
  const letters = slug
    .replace(/[^a-zA-Z]/g, '')
    .toUpperCase()
    .slice(0, 2);
  return letters || 'TR';
};

/**
 * Generates an atomic, unique sequential code following the academy standard:
 * DN-<PREFIX>-<YEAR>-<SEQUENCE> (e.g. DN-FE-26-001 or DN-INS-26-001).
 *
 * @param {'studentCode' | 'instructorCode'} fieldName
 * @param {string} codePrefix - e.g. 'FE', 'BE', 'INS'
 * @returns {Promise<string>}
 */
const generateSequentialCode = async (fieldName, codePrefix) => {
  const currentYear = new Date().getFullYear().toString().slice(-2);
  const prefix = `DN-${codePrefix.toUpperCase()}-${currentYear}-`;

  const highest = await User.findOne({
    [fieldName]: new RegExp(`^${prefix}\\d+$`),
  })
    .sort({ [fieldName]: -1 })
    .select(fieldName)
    .lean();

  let nextSequence = 1;
  if (highest && highest[fieldName]) {
    const parts = highest[fieldName].split('-');
    const currentSeq = parseInt(parts[parts.length - 1], 10);
    if (!isNaN(currentSeq)) {
      nextSequence = currentSeq + 1;
    }
  }

  const paddedSeq = nextSequence.toString().padStart(3, '0');
  return `${prefix}${paddedSeq}`;
};

/**
 * Generates an atomic, unique student code: DN-<COURSE_CODE>-<YEAR>-<SEQUENCE>.
 *
 * @param {string} courseCode - e.g. 'FE' for Front-End
 * @returns {Promise<string>}
 */
const generateStudentCode = (courseCode = 'FE') => generateSequentialCode('studentCode', courseCode);

/**
 * Generates an atomic, unique instructor code: DN-INS-<YEAR>-<SEQUENCE>.
 *
 * @returns {Promise<string>}
 */
const generateInstructorCode = () => generateSequentialCode('instructorCode', 'INS');

/**
 * Generate a random temporary password for student or instructor accounts.
 * Format: DevNest@<4 digits> (e.g., DevNest@8492)
 *
 * @returns {string}
 */
const generateTempPassword = () => {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `DevNest@${randomDigits}`;
};

module.exports = {
  getTrackCodePrefix,
  generateStudentCode,
  generateInstructorCode,
  generateTempPassword,
};
