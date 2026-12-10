const Registration = require('../registrations/registrations.model');
const Course = require('../courses/courses.model');
const Lesson = require('../lessons/lessons.model');
const LessonProgress = require('../lessons/lessonProgress.model');
const Enrollment = require('../enrollments/enrollments.model');
const Task = require('../tasks/tasks.model');
const Submission = require('../tasks/submissions.model');
const Assessment = require('../assessments/assessments.model');
const AssessmentAttempt = require('../assessments/assessmentAttempts.model');
const User = require('../auth/auth.model');
const { AppError } = require('../../utils/AppError');
const { escapeRegex, sanitizeCsvCell } = require('../../utils/securityHelpers');
const {
  getTrackCodePrefix,
  generateStudentCode,
  generateInstructorCode,
  generateTempPassword,
} = require('../../utils/codeGenerator');
const {
  ROLES,
  ACCESS_TYPES,
  PAYMENT_STATUS,
  REGISTRATION_STATUS,
  ENROLLMENT_STATUS,
  SUBMISSION_STATUS,
  ERROR_CODES,
} = require('../../utils/constants');

/**
 * Get overview KPI statistics for admin dashboard.
 */
const getOverviewStats = async () => {
  const [
    totalApplicants,
    paidApplicants,
    pendingApplicants,
    totalStudents,
    totalInstructors,
    totalCourses,
    publishedLessons,
    pendingSubmissions,
  ] = await Promise.all([
    Registration.countDocuments(),
    Registration.countDocuments({ paymentStatus: PAYMENT_STATUS.PAID }),
    Registration.countDocuments({ status: REGISTRATION_STATUS.PENDING }),
    User.countDocuments({ role: ROLES.STUDENT, isActive: true }),
    User.countDocuments({ role: ROLES.INSTRUCTOR, isActive: true }),
    Course.countDocuments({ isActive: true }),
    Lesson.countDocuments({ isPublished: true }),
    Submission.countDocuments({ status: SUBMISSION_STATUS.PENDING }),
  ]);

  const conversionRate =
    totalApplicants > 0 ? Math.round((paidApplicants / totalApplicants) * 100) : 0;

  // Recent 5 applicants
  const recentApplicants = await Registration.find()
    .populate('courseId', 'title cohortName price')
    .sort({ createdAt: -1 })
    .limit(5)
    .lean();

  return {
    kpis: {
      totalApplicants,
      paidApplicants,
      pendingApplicants,
      totalStudents,
      totalInstructors,
      totalCourses,
      publishedLessons,
      pendingSubmissions,
      conversionRate,
    },
    recentApplicants,
  };
};

/**
 * Get paginated applicants with search and filter.
 */
const getApplicants = async ({ status, paymentStatus, referralCode, search, page = 1, limit = 20 }) => {
  const query = {};

  if (status && status !== 'all') {
    query.status = status;
  }

  if (paymentStatus && paymentStatus !== 'all') {
    query.paymentStatus = paymentStatus;
  }

  if (referralCode && referralCode.trim() && referralCode !== 'all') {
    query.referralCode = referralCode.trim().toUpperCase();
  }

  if (search && search.trim()) {
    const s = escapeRegex(search);
    query.$or = [
      { fullName: { $regex: s, $options: 'i' } },
      { email: { $regex: s, $options: 'i' } },
      { phone: { $regex: s, $options: 'i' } },
      { referralCode: { $regex: s, $options: 'i' } },
    ];
  }

  const skip = (Math.max(1, page) - 1) * limit;

  const [applicants, total] = await Promise.all([
    Registration.find(query)
      .populate('courseId', 'title cohortName price currency offerPrice hasOffer slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Registration.countDocuments(query),
  ]);

  return {
    applicants,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

/**
 * Get referral/marketing analytics across all referral codes,
 * and optionally list applicants for a selected code.
 */
const getReferralAnalytics = async ({ search = '', code = '' } = {}) => {
  const matchStage = { referralCode: { $exists: true, $ne: '' } };
  if (search && search.trim()) {
    const s = escapeRegex(search.trim().toUpperCase());
    matchStage.referralCode = { $regex: s, $options: 'i' };
  }

  const codes = await Registration.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$referralCode',
        totalApplicants: { $sum: 1 },
        paidApplicants: {
          $sum: { $cond: [{ $eq: ['$paymentStatus', PAYMENT_STATUS.PAID] }, 1, 0] },
        },
        pendingApplicants: {
          $sum: { $cond: [{ $ne: ['$paymentStatus', PAYMENT_STATUS.PAID] }, 1, 0] },
        },
        latestAt: { $max: '$createdAt' },
        firstAt: { $min: '$createdAt' },
      },
    },
    { $sort: { paidApplicants: -1, totalApplicants: -1, latestAt: -1 } },
    {
      $project: {
        _id: 0,
        code: '$_id',
        totalApplicants: 1,
        paidApplicants: 1,
        pendingApplicants: 1,
        latestAt: 1,
        firstAt: 1,
        conversionRate: {
          $cond: [
            { $gt: ['$totalApplicants', 0] },
            { $round: [{ $multiply: [{ $divide: ['$paidApplicants', '$totalApplicants'] }, 100] }, 0] },
            0,
          ],
        },
      },
    },
  ]);

  const totalReferred = codes.reduce((acc, c) => acc + c.totalApplicants, 0);
  const totalPaid = codes.reduce((acc, c) => acc + c.paidApplicants, 0);
  const overallConversionRate = totalReferred > 0 ? Math.round((totalPaid / totalReferred) * 100) : 0;

  let selectedCodeApplicants = [];
  if (code && code.trim()) {
    selectedCodeApplicants = await Registration.find({
      referralCode: code.trim().toUpperCase(),
    })
      .populate('courseId', 'title cohortName slug price currency')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
  }

  return {
    summary: {
      totalCodes: codes.length,
      totalReferred,
      totalPaid,
      pendingReferred: totalReferred - totalPaid,
      conversionRate: overallConversionRate,
    },
    codes,
    selectedCodeApplicants,
  };
};

/**
 * Update registration status and admin notes.
 */
const updateApplicantStatus = async (id, { status, adminNotes }) => {
  const applicant = await Registration.findById(id);
  if (!applicant) {
    throw new AppError('طلب التسجيل غير موجود', 404, ERROR_CODES.NOT_FOUND);
  }

  if (status) applicant.status = status;
  if (adminNotes !== undefined) applicant.adminNotes = adminNotes;

  await applicant.save();
  return applicant;
};

/**
 * Approve payment, mark status approved, generate student code, and create User + Enrollment.
 * This is the CORE payment-gated activation workflow.
 */
const approvePaymentAndActivateStudent = async (registrationId, { accessType = ACCESS_TYPES.COHORT, initialPassword, adminNotes }) => {
  const registration = await Registration.findById(registrationId).populate('courseId');

  if (!registration) {
    throw new AppError('طلب التسجيل غير موجود', 404, ERROR_CODES.NOT_FOUND);
  }

  const course = registration.courseId;
  if (!course) {
    throw new AppError('الكورس المرتبط بهذا الطلب غير موجود', 404, ERROR_CODES.NOT_FOUND);
  }

  // Check if a user with this email already exists
  let user = await User.findOne({ email: registration.email });
  let studentCode = user?.studentCode;
  let tempPassword = initialPassword || generateTempPassword();

  const trackPrefix = getTrackCodePrefix(course.slug);

  if (!user) {
    // Generate next unique student code matching the selected track (e.g. DN-FE-26-002, DN-BE-26-001)
    studentCode = await generateStudentCode(trackPrefix);
    const passwordHash = await User.hashPassword(tempPassword);

    user = await User.create({
      fullName: registration.fullName,
      email: registration.email,
      phone: registration.phone,
      passwordHash,
      role: ROLES.STUDENT,
      studentCode,
      isActive: true,
    });
  } else if (user.role === ROLES.ADMIN || user.role === ROLES.INSTRUCTOR) {
    throw new AppError(
      'لا يمكن تحويل حساب إدارة أو مدرب إلى حساب طالب عبر بوابة التقديم',
      400,
      ERROR_CODES.VALIDATION_ERROR
    );
  } else if (!user.studentCode) {
    // Existing user (e.g. registered before) gets code
    studentCode = await generateStudentCode(trackPrefix);
    user.studentCode = studentCode;
    user.role = ROLES.STUDENT;
    await user.save();
  }

  // Feature flags based on accessType (cohort vs recorded_only)
  const isCohort = accessType === ACCESS_TYPES.COHORT;
  const features = {
    canAccessTasks: isCohort,
    canAccessExams: isCohort,
    showInLeaderboard: isCohort,
  };

  // Create or update active Enrollment
  let enrollment = await Enrollment.findOne({
    studentId: user._id,
    courseId: course._id,
  });

  if (!enrollment) {
    enrollment = await Enrollment.create({
      studentId: user._id,
      courseId: course._id,
      cohortName: course.cohortName || 'الدفعة الأولى',
      accessType,
      features,
      status: ENROLLMENT_STATUS.ACTIVE,
    });
  } else {
    enrollment.accessType = accessType;
    enrollment.features = features;
    enrollment.status = ENROLLMENT_STATUS.ACTIVE;
    await enrollment.save();
  }

  // Update registration record
  registration.paymentStatus = PAYMENT_STATUS.PAID;
  registration.status = REGISTRATION_STATUS.APPROVED;
  if (adminNotes) registration.adminNotes = adminNotes;
  await registration.save();

  return {
    student: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      studentCode: user.studentCode,
      tempPassword,
    },
    enrollment: {
      id: enrollment._id,
      cohortName: enrollment.cohortName,
      accessType: enrollment.accessType,
      features: enrollment.features,
    },
    courseTitle: course.title,
  };
};

/**
 * Generate CSV data for all or filtered applicants.
 * Includes UTF-8 BOM so Arabic displays correctly in Excel.
 */
const exportApplicantsCsv = async (filters = {}) => {
  const query = {};
  if (filters.status && filters.status !== 'all') query.status = filters.status;
  if (filters.paymentStatus && filters.paymentStatus !== 'all') query.paymentStatus = filters.paymentStatus;
  if (filters.referralCode && filters.referralCode !== 'all') {
    query.referralCode = String(filters.referralCode).trim().toUpperCase();
  }

  const applicants = await Registration.find(query)
    .populate('courseId', 'title cohortName price')
    .sort({ createdAt: -1 })
    .lean();

  const headers = [
    'الاسم الكامل',
    'البريد الإلكتروني',
    'رقم الهاتف',
    'الكورس',
    'الدفعة',
    'مستوى الخبرة',
    'كود الدعوة / التسويق',
    'حالة الدفع',
    'حالة الطلب',
    'تاريخ التقديم',
  ];

  const rows = applicants.map((a) => [
    sanitizeCsvCell(a.fullName || ''),
    sanitizeCsvCell(a.email || ''),
    sanitizeCsvCell(a.phone || ''),
    sanitizeCsvCell(a.courseId?.title || ''),
    sanitizeCsvCell(a.courseId?.cohortName || ''),
    sanitizeCsvCell(a.experienceLevel || ''),
    sanitizeCsvCell(a.referralCode || ''),
    sanitizeCsvCell(a.paymentStatus === PAYMENT_STATUS.PAID ? 'تم الدفع' : 'غير مدفوع'),
    sanitizeCsvCell(a.status),
    sanitizeCsvCell(new Date(a.createdAt).toLocaleDateString('ar-EG')),
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  return csvContent;
};

// ----- Lessons Management -----

const getLessonsForCourse = async (courseId) => {
  return Lesson.find({ courseId }).sort({ order: 1, createdAt: 1 }).lean();
};

const createLesson = async (data) => {
  return Lesson.create(data);
};

const updateLesson = async (id, data) => {
  const lesson = await Lesson.findByIdAndUpdate(id, data, { returnDocument: 'after', runValidators: true });
  if (!lesson) {
    throw new AppError('المحاضرة غير موجودة', 404, ERROR_CODES.NOT_FOUND);
  }
  return lesson;
};

const togglePublishLesson = async (id) => {
  const lesson = await Lesson.findById(id);
  if (!lesson) {
    throw new AppError('المحاضرة غير موجودة', 404, ERROR_CODES.NOT_FOUND);
  }
  lesson.isPublished = !lesson.isPublished;
  await lesson.save();
  return lesson;
};

const deleteLesson = async (id) => {
  const lesson = await Lesson.findByIdAndDelete(id);
  if (!lesson) {
    throw new AppError('المحاضرة غير موجودة', 404, ERROR_CODES.NOT_FOUND);
  }
  return { message: 'تم حذف المحاضرة بنجاح' };
};

// ----- Course Registration Toggle -----

const toggleCourseRegistration = async (courseId) => {
  const course = await Course.findById(courseId);
  if (!course) {
    throw new AppError('الكورس غير موجود', 404, ERROR_CODES.NOT_FOUND);
  }
  course.isRegistrationOpen = !course.isRegistrationOpen;
  await course.save();
  return course;
};

// ----- Students & Sessions Management (Full 360 Admin View) -----

const getStudents = async ({ courseId, search, status } = {}) => {
  const userQuery = { role: ROLES.STUDENT };

  if (status === 'active') userQuery.isActive = true;
  if (status === 'suspended') userQuery.isActive = false;

  if (search && search.trim()) {
    const s = escapeRegex(search);
    userQuery.$or = [
      { fullName: { $regex: s, $options: 'i' } },
      { email: { $regex: s, $options: 'i' } },
      { studentCode: { $regex: s, $options: 'i' } },
      { phone: { $regex: s, $options: 'i' } },
    ];
  }

  // If filtered by courseId, resolve enrolled student IDs first
  if (courseId && courseId !== 'all') {
    const enrolledIds = await Enrollment.find({ courseId }).distinct('studentId');
    userQuery._id = { $in: enrolledIds };
  }

  const students = await User.find(userQuery)
    .select('+activeSessionId')
    .sort({ createdAt: -1 })
    .lean();

  const studentIds = students.map((s) => s._id);

  // Parallel aggregations for complete admin visibility
  const [enrollments, progressCounts, submissionStats, attemptCounts] = await Promise.all([
    Enrollment.find({ studentId: { $in: studentIds } })
      .populate('courseId', 'title slug cohortName')
      .lean(),
    LessonProgress.aggregate([
      { $match: { studentId: { $in: studentIds }, isCompleted: true } },
      { $group: { _id: '$studentId', count: { $sum: 1 } } },
    ]),
    Submission.aggregate([
      { $match: { studentId: { $in: studentIds } } },
      {
        $group: {
          _id: '$studentId',
          total: { $sum: 1 },
          reviewed: {
            $sum: { $cond: [{ $eq: ['$status', SUBMISSION_STATUS.REVIEWED] }, 1, 0] },
          },
          avgScore: { $avg: '$score' },
        },
      },
    ]),
    AssessmentAttempt.aggregate([
      { $match: { studentId: { $in: studentIds } } },
      {
        $group: {
          _id: '$studentId',
          total: { $sum: 1 },
          avgPct: { $avg: '$percentage' },
        },
      },
    ]),
  ]);

  const enrollmentsMap = {};
  enrollments.forEach((e) => {
    const sid = e.studentId.toString();
    if (!enrollmentsMap[sid]) enrollmentsMap[sid] = [];
    enrollmentsMap[sid].push(e);
  });

  const progressMap = {};
  progressCounts.forEach((p) => {
    progressMap[p._id.toString()] = p.count;
  });

  const subMap = {};
  submissionStats.forEach((s) => {
    subMap[s._id.toString()] = {
      total: s.total,
      reviewed: s.reviewed,
      avgScore: s.avgScore !== null ? Math.round(s.avgScore) : null,
    };
  });

  const attMap = {};
  attemptCounts.forEach((a) => {
    attMap[a._id.toString()] = {
      total: a.total,
      avgPct: a.avgPct !== null ? Math.round(a.avgPct) : null,
    };
  });

  return students.map((s) => {
    const sid = s._id.toString();
    const list = enrollmentsMap[sid] || [];
    const primaryEnrollment =
      (courseId && courseId !== 'all'
        ? list.find((e) => e.courseId?._id?.toString() === courseId)
        : null) ||
      list[0] ||
      null;

    return {
      ...s,
      hasActiveSession: !!s.activeSessionId,
      enrollment: primaryEnrollment,
      enrollments: list,
      metrics: {
        completedLessons: progressMap[sid] || 0,
        submissionsCount: subMap[sid]?.total || 0,
        reviewedSubmissions: subMap[sid]?.reviewed || 0,
        avgTaskScore: subMap[sid]?.avgScore ?? null,
        examsCount: attMap[sid]?.total || 0,
        avgExamPct: attMap[sid]?.avgPct ?? null,
      },
    };
  });
};

/**
 * Full 360-degree student dossier for Admin Command Center.
 */
const getStudentDetails = async (studentId) => {
  const student = await User.findOne({ _id: studentId, role: ROLES.STUDENT })
    .select('+activeSessionId')
    .lean();

  if (!student) {
    throw new AppError('الطالب غير موجود', 404, ERROR_CODES.NOT_FOUND);
  }

  const [enrollments, progressRows, submissions, attempts] = await Promise.all([
    Enrollment.find({ studentId }).populate('courseId', 'title slug cohortName').lean(),
    LessonProgress.find({ studentId }).populate('lessonId', 'title moduleNumber order').lean(),
    Submission.find({ studentId })
      .populate('taskId', 'title maxScore moduleNumber')
      .populate('courseId', 'title slug')
      .populate('reviewedBy', 'fullName instructorCode')
      .sort({ createdAt: -1 })
      .lean(),
    AssessmentAttempt.find({ studentId })
      .populate('assessmentId', 'title type passingScore')
      .populate('courseId', 'title slug')
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  const enrolledCourseIds = enrollments.map((e) => e.courseId?._id).filter(Boolean);
  const lessonCounts = await Lesson.aggregate([
    { $match: { courseId: { $in: enrolledCourseIds }, isPublished: true } },
    { $group: { _id: '$courseId', total: { $sum: 1 } } },
  ]);
  const totalLessonMap = {};
  lessonCounts.forEach((item) => {
    totalLessonMap[item._id.toString()] = item.total;
  });

  const enrichedEnrollments = enrollments.map((e) => {
    const cIdStr = e.courseId?._id?.toString();
    const totalLessons = totalLessonMap[cIdStr] || 0;
    const completedLessons = progressRows.filter(
      (p) => p.courseId?.toString() === cIdStr && p.isCompleted
    ).length;
    const progressPct =
      totalLessons > 0 ? Math.min(100, Math.round((completedLessons / totalLessons) * 100)) : 0;

    return {
      ...e,
      totalLessons,
      completedLessons,
      progressPct,
    };
  });

  return {
    student: {
      ...student,
      hasActiveSession: !!student.activeSessionId,
    },
    enrollments: enrichedEnrollments,
    submissions,
    attempts,
  };
};

/**
 * Admin update for student profile, password reset, and enrollment controls.
 */
const updateStudentAdmin = async (studentId, data) => {
  const student = await User.findOne({ _id: studentId, role: ROLES.STUDENT });
  if (!student) {
    throw new AppError('الطالب غير موجود', 404, ERROR_CODES.NOT_FOUND);
  }

  if (data.fullName !== undefined) student.fullName = data.fullName;
  if (data.phone !== undefined) student.phone = data.phone;
  if (typeof data.isActive === 'boolean') {
    student.isActive = data.isActive;
    if (!data.isActive) student.activeSessionId = null;
  }

  let tempPassword = null;
  if (data.newPassword) {
    student.passwordHash = await User.hashPassword(data.newPassword);
    student.activeSessionId = null;
    tempPassword = data.newPassword;
  }

  await student.save();

  if (data.enrollment) {
    const eData = data.enrollment;
    let enrollment = eData.courseId
      ? await Enrollment.findOne({ studentId, courseId: eData.courseId })
      : await Enrollment.findOne({ studentId }).sort({ createdAt: -1 });

    if (!enrollment && eData.courseId) {
      const course = await Course.findById(eData.courseId).lean();
      if (!course) {
        throw new AppError('الكورس غير موجود', 404, ERROR_CODES.NOT_FOUND);
      }
      const isCohort = (eData.accessType || ACCESS_TYPES.COHORT) === ACCESS_TYPES.COHORT;
      enrollment = await Enrollment.create({
        studentId,
        courseId: course._id,
        cohortName: eData.cohortName || course.cohortName || 'الدفعة الأولى',
        accessType: eData.accessType || ACCESS_TYPES.COHORT,
        features: {
          canAccessTasks: eData.features?.canAccessTasks ?? isCohort,
          canAccessExams: eData.features?.canAccessExams ?? isCohort,
          showInLeaderboard: eData.features?.showInLeaderboard ?? isCohort,
        },
        status: eData.status || ENROLLMENT_STATUS.ACTIVE,
      });
    } else if (enrollment) {
      if (eData.accessType) {
        enrollment.accessType = eData.accessType;
        if (!eData.features) {
          const isCohort = eData.accessType === ACCESS_TYPES.COHORT;
          enrollment.features = {
            canAccessTasks: isCohort,
            canAccessExams: isCohort,
            showInLeaderboard: isCohort,
          };
        }
      }
      if (eData.features) {
        enrollment.features = {
          canAccessTasks: eData.features.canAccessTasks ?? enrollment.features.canAccessTasks,
          canAccessExams: eData.features.canAccessExams ?? enrollment.features.canAccessExams,
          showInLeaderboard:
            eData.features.showInLeaderboard ?? enrollment.features.showInLeaderboard,
        };
      }
      if (eData.status) enrollment.status = eData.status;
      if (eData.cohortName) enrollment.cohortName = eData.cohortName;
      await enrollment.save();
    }
  }

  return {
    student: student.toJSON(),
    tempPassword,
  };
};

const resetStudentSession = async (studentId) => {
  const student = await User.findByIdAndUpdate(
    studentId,
    { activeSessionId: null },
    { returnDocument: 'after' }
  );
  if (!student) {
    throw new AppError('الطالب غير موجود', 404, ERROR_CODES.NOT_FOUND);
  }
  return { message: 'تمت إعادة ضبط الجلسة بنجاح، يستطيع الطالب تسجيل الدخول مجدداً' };
};

const toggleStudentActive = async (studentId) => {
  const student = await User.findById(studentId);
  if (!student) {
    throw new AppError('الطالب غير موجود', 404, ERROR_CODES.NOT_FOUND);
  }
  student.isActive = !student.isActive;
  if (!student.isActive) {
    student.activeSessionId = null; // Invalidate current session if suspended
  }
  await student.save();
  return student;
};

// ----- Hero Announcement Management -----
const Announcement = require('./announcement.model');

const getAnnouncementSettings = async () => {
  let doc = await Announcement.findOne({ key: 'hero_announcement' });
  if (!doc) {
    doc = await Announcement.create({ key: 'hero_announcement' });
  }
  return doc;
};

const updateAnnouncementSettings = async (data) => {
  let doc = await Announcement.findOne({ key: 'hero_announcement' });
  if (!doc) {
    doc = await Announcement.create({ key: 'hero_announcement', ...data });
  } else {
    if (typeof data.isEnabled === 'boolean') doc.isEnabled = data.isEnabled;
    if (data.mode) doc.mode = data.mode;
    if (data.selectedCourseSlug) doc.selectedCourseSlug = data.selectedCourseSlug;
    if (data.templates) doc.templates = data.templates;
    if (data.custom) doc.custom = data.custom;
    await doc.save();
  }
  return doc;
};

const getPublicAnnouncement = async () => {
  let doc = await Announcement.findOne({ key: 'hero_announcement' }).lean();
  if (!doc) {
    const created = await Announcement.create({ key: 'hero_announcement' });
    doc = created.toObject();
  }

  if (!doc.isEnabled) {
    return { isEnabled: false };
  }

  if (doc.mode === 'custom') {
    return {
      isEnabled: true,
      mode: 'custom',
      badge: doc.custom?.badge || 'إعلان خاص',
      title: doc.custom?.title || '',
      details: doc.custom?.details || '',
      buttonText: doc.custom?.buttonText || 'سجّل الآن 🚀',
      buttonLink: doc.custom?.buttonLink || '#tracks',
    };
  }

  // Course mode
  const courseSlug = doc.selectedCourseSlug || 'frontend-development';
  const course = await Course.findOne({ slug: courseSlug, isActive: true }).lean();
  const template = doc.templates?.[courseSlug] || {
    badge: 'إعلان مسار تدريبي',
    title: course?.title || 'معسكر تدريبي جديد',
    details: course?.shortDescription || '',
    buttonText: 'سجّل مقعدك الآن 🚀',
  };

  return {
    isEnabled: true,
    mode: 'course',
    courseSlug,
    courseTitle: course?.title,
    isCourseOpen: course?.isRegistrationOpen ?? false,
    badge: template.badge,
    title: template.title,
    details: template.details,
    buttonText: template.buttonText,
    buttonLink: '#tracks',
  };
};

// ----- Course Content & Curriculum Management -----
const getAllCoursesAdmin = async () => {
  const [courses, instructors, enrollmentCounts, lessonCounts, taskCounts, examCounts] =
    await Promise.all([
      Course.find({ isActive: true }).sort({ createdAt: 1 }).lean(),
      User.find({ role: ROLES.INSTRUCTOR })
        .select('fullName email instructorCode specialty isActive assignedCourses')
        .lean(),
      Enrollment.aggregate([
        { $match: { status: ENROLLMENT_STATUS.ACTIVE } },
        { $group: { _id: '$courseId', count: { $sum: 1 } } },
      ]),
      Lesson.aggregate([{ $group: { _id: '$courseId', count: { $sum: 1 } } }]),
      Task.aggregate([{ $group: { _id: '$courseId', count: { $sum: 1 } } }]),
      Assessment.aggregate([{ $group: { _id: '$courseId', count: { $sum: 1 } } }]),
    ]);

  const toMap = (rows) => {
    const map = {};
    rows.forEach((r) => {
      if (r._id) map[r._id.toString()] = r.count;
    });
    return map;
  };

  const studentsMap = toMap(enrollmentCounts);
  const lessonsMap = toMap(lessonCounts);
  const tasksMap = toMap(taskCounts);
  const examsMap = toMap(examCounts);

  return courses.map((course) => {
    const cId = course._id.toString();
    const assignedInstructors = instructors.filter((ins) =>
      (ins.assignedCourses || []).some((id) => id.toString() === cId)
    );
    return {
      ...course,
      assignedInstructors: assignedInstructors.map((ins) => ({
        _id: ins._id,
        fullName: ins.fullName,
        instructorCode: ins.instructorCode,
        specialty: ins.specialty,
        isActive: ins.isActive,
      })),
      stats: {
        studentsCount: studentsMap[cId] || 0,
        lessonsCount: lessonsMap[cId] || 0,
        tasksCount: tasksMap[cId] || 0,
        examsCount: examsMap[cId] || 0,
      },
    };
  });
};

// ----- Instructors Management (Admin-Created & Track-Scoped) -----

const validateCourseIdsExist = async (courseIds) => {
  const uniqueIds = [...new Set(courseIds.map((id) => id.toString()))];
  const validCount = await Course.countDocuments({
    _id: { $in: uniqueIds },
    isActive: true,
  });
  if (validCount !== uniqueIds.length) {
    throw new AppError('أحد المسارات المختارة غير موجود أو غير مفعل', 400, ERROR_CODES.VALIDATION_ERROR);
  }
  return uniqueIds;
};

const getInstructors = async () => {
  const instructors = await User.find({ role: ROLES.INSTRUCTOR })
    .select('+activeSessionId')
    .populate('assignedCourses', 'title slug cohortName')
    .sort({ createdAt: -1 })
    .lean();

  // Compute live workload stats per track across all assigned instructors
  const courseIds = [
    ...new Set(
      instructors.flatMap((ins) => (ins.assignedCourses || []).map((c) => c._id))
    ),
  ];

  const [studentCounts, pendingCounts, lessonCounts, taskCounts] = await Promise.all([
    Enrollment.aggregate([
      { $match: { courseId: { $in: courseIds }, status: ENROLLMENT_STATUS.ACTIVE } },
      { $group: { _id: '$courseId', count: { $sum: 1 } } },
    ]),
    Submission.aggregate([
      { $match: { courseId: { $in: courseIds }, status: SUBMISSION_STATUS.PENDING } },
      { $group: { _id: '$courseId', count: { $sum: 1 } } },
    ]),
    Lesson.aggregate([
      { $match: { courseId: { $in: courseIds } } },
      { $group: { _id: '$courseId', count: { $sum: 1 } } },
    ]),
    Task.aggregate([
      { $match: { courseId: { $in: courseIds } } },
      { $group: { _id: '$courseId', count: { $sum: 1 } } },
    ]),
  ]);

  const toCountMap = (rows) => {
    const map = {};
    rows.forEach((r) => {
      if (r._id) map[r._id.toString()] = r.count;
    });
    return map;
  };

  const sMap = toCountMap(studentCounts);
  const pMap = toCountMap(pendingCounts);
  const lMap = toCountMap(lessonCounts);
  const tMap = toCountMap(taskCounts);

  return instructors.map((ins) => {
    const trackIds = (ins.assignedCourses || []).map((c) => c._id.toString());
    return {
      ...ins,
      hasActiveSession: !!ins.activeSessionId,
      stats: {
        studentsCount: trackIds.reduce((sum, id) => sum + (sMap[id] || 0), 0),
        pendingReviewsCount: trackIds.reduce((sum, id) => sum + (pMap[id] || 0), 0),
        lessonsCount: trackIds.reduce((sum, id) => sum + (lMap[id] || 0), 0),
        tasksCount: trackIds.reduce((sum, id) => sum + (tMap[id] || 0), 0),
      },
    };
  });
};

const createInstructor = async (adminId, data) => {
  const existing = await User.findOne({ email: data.email.toLowerCase() }).lean();
  if (existing) {
    throw new AppError('يوجد حساب مسجل بهذا البريد الإلكتروني بالفعل', 409, ERROR_CODES.VALIDATION_ERROR);
  }

  const validCourseIds = await validateCourseIdsExist(data.assignedCourses);
  const instructorCode = await generateInstructorCode();
  const tempPassword = data.password || generateTempPassword();
  const passwordHash = await User.hashPassword(tempPassword);

  const created = await User.create({
    fullName: data.fullName,
    email: data.email.toLowerCase(),
    phone: data.phone || '',
    specialty: data.specialty || '',
    bio: data.bio || '',
    assignedCourses: validCourseIds,
    role: ROLES.INSTRUCTOR,
    instructorCode,
    passwordHash,
    createdBy: adminId,
    isActive: true,
  });

  const populated = await User.findById(created._id)
    .populate('assignedCourses', 'title slug cohortName')
    .lean();

  return {
    instructor: populated,
    tempPassword,
  };
};

const updateInstructor = async (instructorId, data) => {
  const instructor = await User.findOne({ _id: instructorId, role: ROLES.INSTRUCTOR });
  if (!instructor) {
    throw new AppError('حساب المدرب غير موجود', 404, ERROR_CODES.NOT_FOUND);
  }

  if (data.email && data.email.toLowerCase() !== instructor.email) {
    const duplicate = await User.findOne({ email: data.email.toLowerCase() }).lean();
    if (duplicate) {
      throw new AppError('هذا البريد الإلكتروني مستخدم بالفعل', 409, ERROR_CODES.VALIDATION_ERROR);
    }
    instructor.email = data.email.toLowerCase();
  }

  if (data.assignedCourses) {
    instructor.assignedCourses = await validateCourseIdsExist(data.assignedCourses);
  }

  if (data.fullName !== undefined) instructor.fullName = data.fullName;
  if (data.phone !== undefined) instructor.phone = data.phone;
  if (data.specialty !== undefined) instructor.specialty = data.specialty;
  if (data.bio !== undefined) instructor.bio = data.bio;
  if (typeof data.isActive === 'boolean') {
    instructor.isActive = data.isActive;
    if (!data.isActive) instructor.activeSessionId = null;
  }

  await instructor.save();

  return User.findById(instructor._id)
    .populate('assignedCourses', 'title slug cohortName')
    .lean();
};

const resetInstructorPassword = async (instructorId, data = {}) => {
  const instructor = await User.findOne({ _id: instructorId, role: ROLES.INSTRUCTOR });
  if (!instructor) {
    throw new AppError('حساب المدرب غير موجود', 404, ERROR_CODES.NOT_FOUND);
  }

  const tempPassword = data.password || generateTempPassword();
  instructor.passwordHash = await User.hashPassword(tempPassword);
  instructor.activeSessionId = null;
  await instructor.save();

  return {
    instructorId: instructor._id,
    fullName: instructor.fullName,
    email: instructor.email,
    instructorCode: instructor.instructorCode,
    tempPassword,
  };
};

const resetInstructorSession = async (instructorId) => {
  const instructor = await User.findOneAndUpdate(
    { _id: instructorId, role: ROLES.INSTRUCTOR },
    { activeSessionId: null },
    { returnDocument: 'after' }
  );
  if (!instructor) {
    throw new AppError('حساب المدرب غير موجود', 404, ERROR_CODES.NOT_FOUND);
  }
  return { message: 'تمت إعادة ضبط جلسة المدرب بنجاح' };
};

const toggleInstructorActive = async (instructorId) => {
  const instructor = await User.findOne({ _id: instructorId, role: ROLES.INSTRUCTOR });
  if (!instructor) {
    throw new AppError('حساب المدرب غير موجود', 404, ERROR_CODES.NOT_FOUND);
  }
  instructor.isActive = !instructor.isActive;
  if (!instructor.isActive) {
    instructor.activeSessionId = null;
  }
  await instructor.save();
  return instructor.toJSON();
};

const deleteInstructor = async (instructorId) => {
  const deleted = await User.findOneAndDelete({
    _id: instructorId,
    role: ROLES.INSTRUCTOR,
  });
  if (!deleted) {
    throw new AppError('حساب المدرب غير موجود', 404, ERROR_CODES.NOT_FOUND);
  }
  return { message: 'تم حذف حساب المدرب بنجاح' };
};

const updateCourse = async (courseId, data) => {
  const course = await Course.findByIdAndUpdate(courseId, data, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!course) {
    throw new AppError('الكورس غير موجود', 404, ERROR_CODES.NOT_FOUND);
  }
  return course;
};

module.exports = {
  getOverviewStats,
  getApplicants,
  getReferralAnalytics,
  updateApplicantStatus,
  approvePaymentAndActivateStudent,
  exportApplicantsCsv,
  getLessonsForCourse,
  createLesson,
  updateLesson,
  togglePublishLesson,
  deleteLesson,
  toggleCourseRegistration,
  getStudents,
  getStudentDetails,
  updateStudentAdmin,
  resetStudentSession,
  toggleStudentActive,
  getInstructors,
  createInstructor,
  updateInstructor,
  resetInstructorPassword,
  resetInstructorSession,
  toggleInstructorActive,
  deleteInstructor,
  getAnnouncementSettings,
  updateAnnouncementSettings,
  getPublicAnnouncement,
  getAllCoursesAdmin,
  updateCourse,
};
