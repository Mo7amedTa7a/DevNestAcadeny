const Lesson = require('../lessons/lessons.model');
const LessonProgress = require('../lessons/lessonProgress.model');
const Enrollment = require('../enrollments/enrollments.model');
const Course = require('../courses/courses.model');
const { getCohortLeaderboard } = require('../leaderboard/leaderboard.service');
const { AppError } = require('../../utils/AppError');
const {
  generateVideoToken,
  verifyVideoToken: decryptToken,
  generateWatchSessionToken,
  verifyWatchSessionToken,
  parseDurationToSeconds,
  mergeWatchedRanges,
} = require('../../utils/videoSecurity');
const { ENROLLMENT_STATUS, ERROR_CODES } = require('../../utils/constants');

/**
 * Get student dashboard data.
 * Computes course completion percentage, active enrollment, continue-learning target.
 *
 * @param {string} studentId
 */
const getStudentDashboard = async (studentId) => {
  // Find active enrollment
  const enrollment = await Enrollment.findOne({
    studentId,
    status: ENROLLMENT_STATUS.ACTIVE,
  })
    .populate('courseId')
    .lean();

  if (!enrollment || !enrollment.courseId) {
    return {
      hasActiveCourse: false,
      message: 'ليس لديك اشتراك نشط في أي كورس حالياً. يرجى التواصل مع الإدارة.',
    };
  }

  const course = enrollment.courseId;
  const courseId = course._id;

  // Published lessons query (only published lessons are accessible)
  const now = new Date();
  const publishedQuery = {
    courseId,
    isPublished: true,
    $or: [{ releaseDate: null }, { releaseDate: { $lte: now } }],
  };

  const [totalPublishedLessons, completedLessonsCount, lessons, allProgress] = await Promise.all([
    Lesson.countDocuments(publishedQuery),
    LessonProgress.countDocuments({ studentId, courseId, isCompleted: true }),
    Lesson.find(publishedQuery).sort({ order: 1 }).select('title moduleTitle moduleNumber order duration resources isPublished releaseDate').lean(),
    LessonProgress.find({ studentId, courseId }).lean(),
  ]);

  const progressPercentage =
    totalPublishedLessons > 0
      ? Math.round((completedLessonsCount / totalPublishedLessons) * 100)
      : 0;

  // Map progress to lessons
  const progressMap = {};
  allProgress.forEach((p) => {
    progressMap[p.lessonId.toString()] = p;
  });

  const enrichedLessons = lessons.map((l) => ({
    ...l,
    isCompleted: !!progressMap[l._id.toString()]?.isCompleted,
    lastPositionSeconds: progressMap[l._id.toString()]?.lastPositionSeconds || 0,
  }));

  // Find continue-learning lesson: first uncompleted lesson or first lesson
  const continueLesson =
    enrichedLessons.find((l) => !l.isCompleted) || enrichedLessons[0] || null;

  // Compute live rank among cohort peers
  let cohortRank = '-';
  if (enrollment.features?.showInLeaderboard) {
    try {
      const lb = await getCohortLeaderboard(studentId, courseId);
      cohortRank = lb.myRank?.rank ?? '-';
    } catch (_err) {
      cohortRank = '-';
    }
  }

  return {
    hasActiveCourse: true,
    enrollment: {
      id: enrollment._id,
      cohortName: enrollment.cohortName,
      accessType: enrollment.accessType,
      features: enrollment.features,
      enrolledAt: enrollment.enrolledAt,
    },
    course: {
      id: course._id,
      title: course.title,
      slug: course.slug,
      cohortName: course.cohortName,
    },
    metrics: {
      totalPublishedLessons,
      completedLessonsCount,
      progressPercentage,
      cohortRank,
    },
    continueLesson,
    lessons: enrichedLessons,
  };
};

/**
 * Get all published lessons for the student's enrolled course.
 */
const getCourseLessons = async (studentId, courseId) => {
  // Verify enrollment
  const enrollment = await Enrollment.findOne({
    studentId,
    courseId,
    status: ENROLLMENT_STATUS.ACTIVE,
  });

  if (!enrollment) {
    throw new AppError('لا تمتلك اشتراكاً نشطاً في هذا الكورس', 403, ERROR_CODES.ENROLLMENT_REQUIRED);
  }

  const now = new Date();
  const publishedQuery = {
    courseId,
    isPublished: true,
    $or: [{ releaseDate: null }, { releaseDate: { $lte: now } }],
  };

  const [lessons, progressList] = await Promise.all([
    Lesson.find(publishedQuery).sort({ order: 1 }).select('title moduleTitle moduleNumber order duration isPublished releaseDate').lean(),
    LessonProgress.find({ studentId, courseId }).lean(),
  ]);

  const progressMap = {};
  progressList.forEach((p) => {
    progressMap[p.lessonId.toString()] = p;
  });

  return lessons.map((l) => ({
    ...l,
    isCompleted: !!progressMap[l._id.toString()]?.isCompleted,
    lastPositionSeconds: progressMap[l._id.toString()]?.lastPositionSeconds || 0,
  }));
};

/**
 * Get a single lesson for playback.
 * Enforces:
 * 1. Active enrollment check.
 * 2. Drip published check (`isPublished === true`).
 * 3. Never returns raw YouTube URL; returns an encrypted `videoToken`.
 *
 * @param {string} studentId
 * @param {string} lessonId
 * @param {string} sessionId
 */
const getSecureLesson = async (studentId, lessonId, sessionId) => {
  const lesson = await Lesson.findById(lessonId).populate('courseId');

  if (!lesson) {
    throw new AppError('المحاضرة غير موجودة', 404, ERROR_CODES.NOT_FOUND);
  }

  // 1. Enrollment check
  const enrollment = await Enrollment.findOne({
    studentId,
    courseId: lesson.courseId._id,
    status: ENROLLMENT_STATUS.ACTIVE,
  });

  if (!enrollment) {
    throw new AppError('لا تمتلك اشتراكاً نشطاً في هذا الكورس', 403, ERROR_CODES.ENROLLMENT_REQUIRED);
  }

  // 2. Drip check
  if (!lesson.isPublished) {
    throw new AppError('هذه المحاضرة لم تُنشر بعد، ستتاح قريباً حسب جدول الدفعة', 403, ERROR_CODES.ENROLLMENT_FEATURE_DENIED);
  }

  if (lesson.releaseDate && new Date(lesson.releaseDate) > new Date()) {
    throw new AppError(
      `هذه المحاضرة مجدولة للنشر بتاريخ ${new Date(lesson.releaseDate).toLocaleDateString('ar-EG')}`,
      403,
      ERROR_CODES.ENROLLMENT_FEATURE_DENIED
    );
  }

  // Look up student progress for this lesson
  const progress = await LessonProgress.findOne({ studentId, lessonId }).lean();

  // 3. Generate secure video token & watch-progress session token
  const videoToken = generateVideoToken(lesson.youtubeVideoId, studentId, sessionId);
  const watchSessionToken = generateWatchSessionToken(studentId, lesson._id, sessionId);
  const totalDurationSeconds = parseDurationToSeconds(lesson.duration);
  const requiredWatchSeconds = Math.max(10, Math.floor(totalDurationSeconds * 0.9));
  const verifiedWatchSeconds = progress?.watchTimeSeconds || 0;
  const watchPercentage = progress?.isCompleted
    ? 100
    : Math.min(99, Math.round((verifiedWatchSeconds / requiredWatchSeconds) * 100));

  return {
    lesson: {
      id: lesson._id,
      title: lesson.title,
      moduleTitle: lesson.moduleTitle,
      moduleNumber: lesson.moduleNumber,
      order: lesson.order,
      duration: lesson.duration,
      durationSeconds: totalDurationSeconds,
      description: lesson.description,
      resources: lesson.resources,
      courseId: lesson.courseId._id,
      courseTitle: lesson.courseId.title,
      cohortName: lesson.courseId.cohortName,
    },
    videoToken,
    watchSessionToken,
    progress: {
      isCompleted: !!progress?.isCompleted,
      lastPositionSeconds: progress?.lastPositionSeconds || 0,
      maxWatchedPosition: progress?.maxWatchedPosition || 0,
      watchTimeSeconds: verifiedWatchSeconds,
      requiredWatchSeconds,
      watchPercentage,
    },
  };
};

/**
 * Resolve video playback ID from encrypted token in-memory.
 */
const resolveVideoToken = async (studentId, token, sessionId) => {
  const videoId = decryptToken(token, studentId, sessionId);
  return { videoId };
};

/**
 * Record verified video playback heartbeat and automatically mark lecture completed
 * only once unique server-verified watch intervals reach >= 90% of lecture duration.
 */
const updateLessonProgress = async (
  studentId,
  lessonId,
  sessionId,
  { watchSessionToken, event = 'heartbeat', positionSeconds }
) => {
  const lesson = await Lesson.findById(lessonId);

  if (!lesson) {
    throw new AppError('المحاضرة غير موجودة', 404, ERROR_CODES.NOT_FOUND);
  }

  const courseId = lesson.courseId;

  // Enforce active enrollment and published/drip release checks (anti-IDOR)
  const enrollment = await Enrollment.findOne({
    studentId,
    courseId,
    status: ENROLLMENT_STATUS.ACTIVE,
  }).lean();

  if (!enrollment) {
    throw new AppError('لا تمتلك اشتراكاً نشطاً في هذا الكورس', 403, ERROR_CODES.ENROLLMENT_REQUIRED);
  }

  if (!lesson.isPublished || (lesson.releaseDate && new Date(lesson.releaseDate) > new Date())) {
    throw new AppError('هذه المحاضرة غير متاحة حالياً', 403, ERROR_CODES.ENROLLMENT_FEATURE_DENIED);
  }

  // Verify signed watch session token bound to student, lesson, and active auth session
  const { nonce } = verifyWatchSessionToken(watchSessionToken, studentId, lessonId, sessionId);

  const now = new Date();
  const totalDurationSeconds = parseDurationToSeconds(lesson.duration);
  const requiredWatchSeconds = Math.max(10, Math.floor(totalDurationSeconds * 0.9));
  const clampedPos = Math.max(0, Math.min(totalDurationSeconds, Number(positionSeconds) || 0));

  let progress = await LessonProgress.findOne({ studentId, lessonId });
  if (!progress) {
    progress = new LessonProgress({
      studentId,
      courseId,
      lessonId,
      watchedRanges: [],
      maxWatchedPosition: 0,
      watchTimeSeconds: 0,
      lastPositionSeconds: clampedPos,
      lastHeartbeatAt: now,
      lastHeartbeatPosition: clampedPos,
      activeWatchNonce: nonce,
    });
  }

  // Reject parallel playback from an older tab/stream
  if (event !== 'start' && progress.activeWatchNonce && progress.activeWatchNonce !== nonce) {
    throw new AppError(
      'تم فتح المحاضرة في نافذة أو جلسة أخرى، يرجى متابعة المشاهدة من الجلسة النشطة',
      409,
      ERROR_CODES.AUTH_FORBIDDEN
    );
  }

  let ranges = Array.isArray(progress.watchedRanges)
    ? progress.watchedRanges.map((r) => ({ start: r.start, end: r.end }))
    : [];
  let maxWatchedPosition = progress.maxWatchedPosition || 0;

  if (event === 'start' || progress.activeWatchNonce !== nonce || !progress.lastHeartbeatAt) {
    // Initialize/re-anchor heartbeat stream without granting any unverified jump
    progress.activeWatchNonce = nonce;
    progress.lastHeartbeatAt = now;
    progress.lastHeartbeatPosition = clampedPos;
  } else {
    const wallElapsed = (now.getTime() - new Date(progress.lastHeartbeatAt).getTime()) / 1000;
    const prevPos = progress.lastHeartbeatPosition ?? clampedPos;
    const posDelta = clampedPos - prevPos;

    // Cap single heartbeat window at 45s to prevent long idle-tab exploits
    const cappedWall = Math.min(Math.max(0, wallElapsed), 45);
    // Max allowed playback speed is 2x (+ tiny drift/network margin)
    const maxAllowedDelta = cappedWall * 2.05 + 2.5;

    if (wallElapsed >= 1 && posDelta > 0 && posDelta <= maxAllowedDelta) {
      ranges.push({ start: prevPos, end: clampedPos });
      maxWatchedPosition = Math.max(maxWatchedPosition, clampedPos);
    }

    progress.lastHeartbeatAt = now;
    progress.lastHeartbeatPosition = clampedPos;
  }

  const { merged, totalSeconds } = mergeWatchedRanges(ranges);
  progress.watchedRanges = merged;
  progress.watchTimeSeconds = totalSeconds;
  progress.maxWatchedPosition = maxWatchedPosition;
  progress.lastPositionSeconds = clampedPos;

  const wasCompleted = !!progress.isCompleted;
  const reachedThreshold = totalSeconds >= requiredWatchSeconds;
  const justCompleted = !wasCompleted && reachedThreshold;

  if (wasCompleted || reachedThreshold) {
    progress.isCompleted = true;
    progress.completedAt = progress.completedAt || now;
  }

  await progress.save();

  // Recalculate course completion percentage
  const [totalPublished, completedCount] = await Promise.all([
    Lesson.countDocuments({ courseId, isPublished: true }),
    LessonProgress.countDocuments({ studentId, courseId, isCompleted: true }),
  ]);

  const progressPercentage =
    totalPublished > 0 ? Math.round((completedCount / totalPublished) * 100) : 0;

  const watchPercentage = progress.isCompleted
    ? 100
    : Math.min(99, Math.round((totalSeconds / requiredWatchSeconds) * 100));

  return {
    progress,
    progressPercentage,
    verifiedWatchSeconds: totalSeconds,
    requiredWatchSeconds,
    watchPercentage,
    justCompleted,
  };
};

module.exports = {
  getStudentDashboard,
  getCourseLessons,
  getSecureLesson,
  resolveVideoToken,
  updateLessonProgress,
};
