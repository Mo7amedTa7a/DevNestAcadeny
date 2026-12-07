const Course = require('../courses/courses.model');
const Lesson = require('../lessons/lessons.model');
const LessonProgress = require('../lessons/lessonProgress.model');
const Enrollment = require('../enrollments/enrollments.model');
const Task = require('../tasks/tasks.model');
const Submission = require('../tasks/submissions.model');
const Assessment = require('../assessments/assessments.model');
const AssessmentAttempt = require('../assessments/assessmentAttempts.model');
const User = require('../auth/auth.model');
const adminService = require('../admin/admin.service');
const tasksService = require('../tasks/tasks.service');
const assessmentsService = require('../assessments/assessments.service');
const { assertCourseAccess } = require('../../middlewares/rbac.middleware');
const { AppError } = require('../../utils/AppError');
const { escapeRegex } = require('../../utils/securityHelpers');
const {
  ROLES,
  ENROLLMENT_STATUS,
  SUBMISSION_STATUS,
  ERROR_CODES,
} = require('../../utils/constants');

/**
 * Resolve course IDs accessible by this user (Admin -> all active, Instructor -> assigned).
 */
const resolveAccessibleCourseIds = async (user, requestedCourseId) => {
  if (requestedCourseId && requestedCourseId !== 'all') {
    assertCourseAccess(user, requestedCourseId);
    return [requestedCourseId];
  }

  if (user.role === ROLES.ADMIN) {
    const courses = await Course.find({ isActive: true }).select('_id').lean();
    return courses.map((c) => c._id.toString());
  }

  return (user.assignedCourses || []).map((id) => id.toString());
};

/**
 * Load a document's courseId and enforce track ownership before mutating or inspecting.
 */
const assertEntityAccess = async (Model, entityId, user, notFoundMsg) => {
  const doc = await Model.findById(entityId).select('courseId').lean();
  if (!doc) {
    throw new AppError(notFoundMsg, 404, ERROR_CODES.NOT_FOUND);
  }
  assertCourseAccess(user, doc.courseId);
  return doc;
};

// ==========================================
// DASHBOARD & TRACK OVERVIEW
// ==========================================

const getMyCourses = async (user) => {
  const query =
    user.role === ROLES.ADMIN
      ? { isActive: true }
      : { _id: { $in: user.assignedCourses || [] }, isActive: true };

  return Course.find(query).sort({ createdAt: 1 }).lean();
};

const getDashboard = async (user) => {
  const courses = await getMyCourses(user);
  const courseIds = courses.map((c) => c._id);

  if (courseIds.length === 0) {
    return {
      courses: [],
      kpis: {
        totalStudents: 0,
        publishedLessons: 0,
        totalLessons: 0,
        activeTasks: 0,
        pendingReviews: 0,
        activeAssessments: 0,
      },
      pendingQueue: [],
    };
  }

  const [
    enrollmentsByCourse,
    lessonsByCourse,
    publishedByCourse,
    tasksByCourse,
    examsByCourse,
    pendingByCourse,
    pendingQueue,
  ] = await Promise.all([
    Enrollment.aggregate([
      { $match: { courseId: { $in: courseIds }, status: ENROLLMENT_STATUS.ACTIVE } },
      { $group: { _id: '$courseId', count: { $sum: 1 } } },
    ]),
    Lesson.aggregate([
      { $match: { courseId: { $in: courseIds } } },
      { $group: { _id: '$courseId', count: { $sum: 1 } } },
    ]),
    Lesson.aggregate([
      { $match: { courseId: { $in: courseIds }, isPublished: true } },
      { $group: { _id: '$courseId', count: { $sum: 1 } } },
    ]),
    Task.aggregate([
      { $match: { courseId: { $in: courseIds }, isActive: true } },
      { $group: { _id: '$courseId', count: { $sum: 1 } } },
    ]),
    Assessment.aggregate([
      { $match: { courseId: { $in: courseIds }, isPublished: true } },
      { $group: { _id: '$courseId', count: { $sum: 1 } } },
    ]),
    Submission.aggregate([
      { $match: { courseId: { $in: courseIds }, status: SUBMISSION_STATUS.PENDING } },
      { $group: { _id: '$courseId', count: { $sum: 1 } } },
    ]),
    Submission.find({ courseId: { $in: courseIds }, status: SUBMISSION_STATUS.PENDING })
      .populate('studentId', 'fullName studentCode email')
      .populate('taskId', 'title maxScore moduleNumber')
      .populate('courseId', 'title slug')
      .sort({ createdAt: 1 })
      .limit(10)
      .lean(),
  ]);

  const toMap = (rows) => {
    const m = {};
    rows.forEach((r) => {
      if (r._id) m[r._id.toString()] = r.count;
    });
    return m;
  };

  const sMap = toMap(enrollmentsByCourse);
  const lMap = toMap(lessonsByCourse);
  const pMap = toMap(publishedByCourse);
  const tMap = toMap(tasksByCourse);
  const eMap = toMap(examsByCourse);
  const rMap = toMap(pendingByCourse);

  const coursesWithStats = courses.map((c) => {
    const id = c._id.toString();
    return {
      ...c,
      stats: {
        studentsCount: sMap[id] || 0,
        totalLessons: lMap[id] || 0,
        publishedLessons: pMap[id] || 0,
        activeTasks: tMap[id] || 0,
        activeAssessments: eMap[id] || 0,
        pendingReviews: rMap[id] || 0,
      },
    };
  });

  const sumBy = (map) => Object.values(map).reduce((acc, v) => acc + v, 0);

  return {
    courses: coursesWithStats,
    kpis: {
      totalStudents: sumBy(sMap),
      totalLessons: sumBy(lMap),
      publishedLessons: sumBy(pMap),
      activeTasks: sumBy(tMap),
      pendingReviews: sumBy(rMap),
      activeAssessments: sumBy(eMap),
    },
    pendingQueue,
  };
};

// ==========================================
// TRACK-SCOPED STUDENTS & PROGRESS
// ==========================================

const getTrackStudents = async (user, { courseId, search } = {}) => {
  const courseIds = await resolveAccessibleCourseIds(user, courseId);
  if (courseIds.length === 0) return [];

  const enrollments = await Enrollment.find({
    courseId: { $in: courseIds },
  })
    .populate('courseId', 'title slug cohortName')
    .sort({ createdAt: -1 })
    .lean();

  if (enrollments.length === 0) return [];

  const studentIds = [...new Set(enrollments.map((e) => e.studentId.toString()))];

  const userQuery = { _id: { $in: studentIds }, role: ROLES.STUDENT };
  if (search && search.trim()) {
    const s = escapeRegex(search);
    userQuery.$or = [
      { fullName: { $regex: s, $options: 'i' } },
      { email: { $regex: s, $options: 'i' } },
      { studentCode: { $regex: s, $options: 'i' } },
    ];
  }

  const users = await User.find(userQuery)
    .select('fullName email phone studentCode isActive createdAt')
    .lean();

  const userMap = {};
  users.forEach((u) => {
    userMap[u._id.toString()] = u;
  });

  const filteredStudentIds = users.map((u) => u._id);

  const [lessonTotals, progressCounts, submissionStats, attemptStats] = await Promise.all([
    Lesson.aggregate([
      { $match: { courseId: { $in: courseIds.map((id) => new Course({ _id: id })._id) }, isPublished: true } },
      { $group: { _id: '$courseId', total: { $sum: 1 } } },
    ]),
    LessonProgress.aggregate([
      {
        $match: {
          studentId: { $in: filteredStudentIds },
          courseId: { $in: courseIds.map((id) => new Course({ _id: id })._id) },
          isCompleted: true,
        },
      },
      { $group: { _id: { studentId: '$studentId', courseId: '$courseId' }, count: { $sum: 1 } } },
    ]),
    Submission.aggregate([
      {
        $match: {
          studentId: { $in: filteredStudentIds },
          courseId: { $in: courseIds.map((id) => new Course({ _id: id })._id) },
        },
      },
      {
        $group: {
          _id: { studentId: '$studentId', courseId: '$courseId' },
          total: { $sum: 1 },
          pending: { $sum: { $cond: [{ $eq: ['$status', SUBMISSION_STATUS.PENDING] }, 1, 0] } },
          avgScore: { $avg: '$score' },
        },
      },
    ]),
    AssessmentAttempt.aggregate([
      {
        $match: {
          studentId: { $in: filteredStudentIds },
          courseId: { $in: courseIds.map((id) => new Course({ _id: id })._id) },
        },
      },
      {
        $group: {
          _id: { studentId: '$studentId', courseId: '$courseId' },
          total: { $sum: 1 },
          avgPct: { $avg: '$percentage' },
        },
      },
    ]),
  ]);

  const totalLessonsMap = {};
  lessonTotals.forEach((item) => {
    totalLessonsMap[item._id.toString()] = item.total;
  });

  const makeKey = (sId, cId) => `${sId.toString()}__${cId.toString()}`;
  const progressMap = {};
  progressCounts.forEach((p) => {
    progressMap[makeKey(p._id.studentId, p._id.courseId)] = p.count;
  });

  const subMap = {};
  submissionStats.forEach((s) => {
    subMap[makeKey(s._id.studentId, s._id.courseId)] = s;
  });

  const attMap = {};
  attemptStats.forEach((a) => {
    attMap[makeKey(a._id.studentId, a._id.courseId)] = a;
  });

  return enrollments
    .filter((e) => userMap[e.studentId.toString()])
    .map((e) => {
      const student = userMap[e.studentId.toString()];
      const cIdStr = e.courseId?._id?.toString();
      const key = makeKey(student._id, cIdStr);
      const totalLessons = totalLessonsMap[cIdStr] || 0;
      const completedLessons = progressMap[key] || 0;
      const progressPct =
        totalLessons > 0 ? Math.min(100, Math.round((completedLessons / totalLessons) * 100)) : 0;
      const subInfo = subMap[key];
      const attInfo = attMap[key];

      return {
        enrollmentId: e._id,
        student,
        course: e.courseId,
        cohortName: e.cohortName,
        accessType: e.accessType,
        status: e.status,
        enrolledAt: e.enrolledAt,
        metrics: {
          completedLessons,
          totalLessons,
          progressPct,
          submissionsCount: subInfo?.total || 0,
          pendingReviews: subInfo?.pending || 0,
          avgTaskScore:
            subInfo?.avgScore !== null && subInfo?.avgScore !== undefined
              ? Math.round(subInfo.avgScore)
              : null,
          examsCount: attInfo?.total || 0,
          avgExamPct:
            attInfo?.avgPct !== null && attInfo?.avgPct !== undefined
              ? Math.round(attInfo.avgPct)
              : null,
        },
      };
    });
};

const getStudentTrackProgress = async (user, studentId, courseId) => {
  assertCourseAccess(user, courseId);

  const [student, enrollment] = await Promise.all([
    User.findOne({ _id: studentId, role: ROLES.STUDENT })
      .select('fullName email phone studentCode isActive')
      .lean(),
    Enrollment.findOne({ studentId, courseId })
      .populate('courseId', 'title slug cohortName')
      .lean(),
  ]);

  if (!student || !enrollment) {
    throw new AppError('الطالب غير مسجل في هذا المسار', 404, ERROR_CODES.NOT_FOUND);
  }

  const [totalLessons, completedCount, submissions, attempts] = await Promise.all([
    Lesson.countDocuments({ courseId, isPublished: true }),
    LessonProgress.countDocuments({ studentId, courseId, isCompleted: true }),
    Submission.find({ studentId, courseId })
      .populate('taskId', 'title maxScore moduleNumber deadline')
      .sort({ createdAt: -1 })
      .lean(),
    AssessmentAttempt.find({ studentId, courseId })
      .populate('assessmentId', 'title type passingScore')
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  return {
    student,
    enrollment,
    progress: {
      completedLessons: completedCount,
      totalLessons,
      progressPct:
        totalLessons > 0 ? Math.min(100, Math.round((completedCount / totalLessons) * 100)) : 0,
    },
    submissions,
    attempts,
  };
};

// ==========================================
// TRACK-SCOPED LESSONS, TASKS & EXAMS
// ==========================================

const getLessonsForCourse = async (user, courseId) => {
  assertCourseAccess(user, courseId);
  return adminService.getLessonsForCourse(courseId);
};

const createLesson = async (user, data) => {
  assertCourseAccess(user, data.courseId);
  return adminService.createLesson(data);
};

const updateLesson = async (user, lessonId, data) => {
  await assertEntityAccess(Lesson, lessonId, user, 'المحاضرة غير موجودة');
  if (data.courseId) assertCourseAccess(user, data.courseId);
  return adminService.updateLesson(lessonId, data);
};

const togglePublishLesson = async (user, lessonId) => {
  await assertEntityAccess(Lesson, lessonId, user, 'المحاضرة غير موجودة');
  return adminService.togglePublishLesson(lessonId);
};

const deleteLesson = async (user, lessonId) => {
  await assertEntityAccess(Lesson, lessonId, user, 'المحاضرة غير موجودة');
  return adminService.deleteLesson(lessonId);
};

const getTasks = async (user, courseId) => {
  const courseIds = await resolveAccessibleCourseIds(user, courseId);
  if (courseIds.length === 0) return [];
  if (courseId && courseId !== 'all') {
    return tasksService.getAdminTasks(courseId);
  }
  const tasks = await tasksService.getAdminTasks();
  const allowed = new Set(courseIds);
  return tasks.filter((t) => allowed.has(t.courseId?.toString()));
};

const createTask = async (user, data) => {
  assertCourseAccess(user, data.courseId);
  return tasksService.createTask(data);
};

const updateTask = async (user, taskId, data) => {
  await assertEntityAccess(Task, taskId, user, 'المهمة غير موجودة');
  if (data.courseId) assertCourseAccess(user, data.courseId);
  return tasksService.updateTask(taskId, data);
};

const deleteTask = async (user, taskId) => {
  await assertEntityAccess(Task, taskId, user, 'المهمة غير موجودة');
  return tasksService.deleteTask(taskId);
};

const getTaskSubmissions = async (user, taskId) => {
  await assertEntityAccess(Task, taskId, user, 'المهمة غير موجودة');
  return tasksService.getTaskSubmissions(taskId);
};

const gradeSubmission = async (user, submissionId, data) => {
  await assertEntityAccess(Submission, submissionId, user, 'التسليم غير موجود');
  return tasksService.gradeSubmission(submissionId, data, user.id);
};

const getAssessments = async (user, courseId) => {
  const courseIds = await resolveAccessibleCourseIds(user, courseId);
  if (courseIds.length === 0) return [];
  if (courseId && courseId !== 'all') {
    return assessmentsService.getAdminAssessments(courseId);
  }
  const assessments = await assessmentsService.getAdminAssessments();
  const allowed = new Set(courseIds);
  return assessments.filter((a) => allowed.has(a.courseId?.toString()));
};

const createAssessment = async (user, data) => {
  assertCourseAccess(user, data.courseId);
  return assessmentsService.createAssessment(data);
};

const updateAssessment = async (user, assessmentId, data) => {
  await assertEntityAccess(Assessment, assessmentId, user, 'الاختبار غير موجود');
  if (data.courseId) assertCourseAccess(user, data.courseId);
  return assessmentsService.updateAssessment(assessmentId, data);
};

const deleteAssessment = async (user, assessmentId) => {
  await assertEntityAccess(Assessment, assessmentId, user, 'الاختبار غير موجود');
  return assessmentsService.deleteAssessment(assessmentId);
};

const getAssessmentAttempts = async (user, assessmentId) => {
  await assertEntityAccess(Assessment, assessmentId, user, 'الاختبار غير موجود');
  return assessmentsService.getAssessmentAttempts(assessmentId);
};

module.exports = {
  getMyCourses,
  getDashboard,
  getTrackStudents,
  getStudentTrackProgress,
  getLessonsForCourse,
  createLesson,
  updateLesson,
  togglePublishLesson,
  deleteLesson,
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  getTaskSubmissions,
  gradeSubmission,
  getAssessments,
  createAssessment,
  updateAssessment,
  deleteAssessment,
  getAssessmentAttempts,
};
