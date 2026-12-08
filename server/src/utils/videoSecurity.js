const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { env } = require('../config/env');
const { AppError } = require('./AppError');
const { ERROR_CODES } = require('./constants');

/**
 * Generate a short-lived (15 minutes) signed video token.
 * This encapsulates the YouTube Video ID and binds it to the student's ID and active session.
 *
 * @param {string} videoId - YouTube Video ID (e.g. 'dQw4w9WgXcQ')
 * @param {string} userId
 * @param {string} sessionId
 * @returns {string} Encrypted/signed JWT token
 */
const generateVideoToken = (videoId, userId, sessionId) => {
  return jwt.sign(
    {
      vid: videoId,
      sub: userId,
      sid: sessionId,
      purpose: 'video_playback',
    },
    env.JWT_SECRET,
    { expiresIn: '15m' }
  );
};

/**
 * Decrypt and verify a video token to retrieve the playback ID.
 * Validates that the token belongs to the requesting student and session.
 *
 * @param {string} token
 * @param {string} userId
 * @param {string} sessionId
 * @returns {string} YouTube Video ID
 */
const verifyVideoToken = (token, userId, sessionId) => {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);

    if (
      decoded.purpose !== 'video_playback' ||
      decoded.sub !== userId.toString() ||
      decoded.sid !== sessionId
    ) {
      throw new AppError('توكن الفيديو غير صالح لهذه الجلسة', 403, ERROR_CODES.AUTH_FORBIDDEN);
    }

    return decoded.vid;
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new AppError('انتهت صلاحية تشغيل الفيديو، يرجى تحديث الصفحة', 401, ERROR_CODES.AUTH_SESSION_EXPIRED);
    }
    throw new AppError('توكن الفيديو غير صالح', 403, ERROR_CODES.AUTH_TOKEN_INVALID);
  }
};

/**
 * Generate a signed watch-progress session token bound to student, lesson, and auth session.
 *
 * @param {string} userId
 * @param {string} lessonId
 * @param {string} sessionId
 * @returns {string}
 */
const generateWatchSessionToken = (userId, lessonId, sessionId) => {
  return jwt.sign(
    {
      sub: userId.toString(),
      lid: lessonId.toString(),
      sid: sessionId,
      nonce: crypto.randomUUID(),
      purpose: 'watch_progress',
    },
    env.JWT_SECRET,
    { expiresIn: '6h' }
  );
};

/**
 * Verify a watch-progress session token and return its unique nonce.
 *
 * @param {string} token
 * @param {string} userId
 * @param {string} lessonId
 * @param {string} sessionId
 * @returns {{ nonce: string }}
 */
const verifyWatchSessionToken = (token, userId, lessonId, sessionId) => {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (
      decoded.purpose !== 'watch_progress' ||
      decoded.sub !== userId.toString() ||
      decoded.lid !== lessonId.toString() ||
      decoded.sid !== sessionId ||
      !decoded.nonce
    ) {
      throw new AppError('جلسة تتبع المشاهدة غير صالحة', 403, ERROR_CODES.AUTH_FORBIDDEN);
    }
    return { nonce: decoded.nonce };
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new AppError('انتهت صلاحية جلسة المشاهدة، يرجى تحديث الصفحة', 401, ERROR_CODES.AUTH_SESSION_EXPIRED);
    }
    if (error instanceof AppError) throw error;
    throw new AppError('توكن تتبع المشاهدة غير صالح', 403, ERROR_CODES.AUTH_TOKEN_INVALID);
  }
};

/**
 * Parse a lesson duration string (e.g. '1:45:00', '45:00', '120') into seconds.
 *
 * @param {string|number} durationStr
 * @returns {number}
 */
const parseDurationToSeconds = (durationStr) => {
  if (typeof durationStr === 'number' && Number.isFinite(durationStr) && durationStr > 0) {
    return Math.round(durationStr);
  }
  const str = String(durationStr || '').trim();
  const parts = str.split(':').map((p) => Number(p));
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) {
    return 5400;
  }
  if (parts.length === 3) {
    return Math.max(10, Math.round(parts[0] * 3600 + parts[1] * 60 + parts[2]));
  }
  if (parts.length === 2) {
    return Math.max(10, Math.round(parts[0] * 60 + parts[1]));
  }
  if (parts.length === 1 && parts[0] > 0) {
    return Math.max(10, Math.round(parts[0]));
  }
  return 5400;
};

/**
 * Merge overlapping or adjacent [start, end] watch intervals and compute total unique seconds.
 *
 * @param {Array<{start: number, end: number}>} ranges
 * @returns {{ merged: Array<{start: number, end: number}>, totalSeconds: number }}
 */
const mergeWatchedRanges = (ranges = []) => {
  const valid = ranges
    .filter((r) => r && Number.isFinite(r.start) && Number.isFinite(r.end) && r.end > r.start)
    .map((r) => ({ start: Math.max(0, r.start), end: Math.max(0, r.end) }))
    .sort((a, b) => a.start - b.start);

  if (valid.length === 0) {
    return { merged: [], totalSeconds: 0 };
  }

  const merged = [{ ...valid[0] }];
  for (let i = 1; i < valid.length; i += 1) {
    const curr = valid[i];
    const last = merged[merged.length - 1];
    // Merge intervals within a 2s tolerance
    if (curr.start <= last.end + 2) {
      last.end = Math.max(last.end, curr.end);
    } else {
      merged.push({ ...curr });
    }
  }

  const totalSeconds = Math.round(
    merged.reduce((sum, r) => sum + (r.end - r.start), 0)
  );

  return { merged, totalSeconds };
};

module.exports = {
  generateVideoToken,
  verifyVideoToken,
  generateWatchSessionToken,
  verifyWatchSessionToken,
  parseDurationToSeconds,
  mergeWatchedRanges,
};
