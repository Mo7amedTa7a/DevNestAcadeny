const { Router } = require('express');
const { protect } = require('../../middlewares/auth.middleware');
const { requireRole } = require('../../middlewares/rbac.middleware');
const { validate } = require('../../middlewares/validate.middleware');
const { ROLES } = require('../../utils/constants');
const {
  updateApplicantStatusSchema,
  approvePaymentSchema,
  createLessonSchema,
  updateLessonSchema,
  createInstructorSchema,
  updateInstructorSchema,
  resetPasswordSchema,
  updateStudentAdminSchema,
  updateCourseSchema,
  updateAnnouncementSchema,
  idParamSchema,
  courseIdParamSchema,
} = require('./admin.validation');
const adminController = require('./admin.controller');

const router = Router();

// Protect ALL admin routes: must be authenticated and have role 'admin'
router.use(protect, requireRole(ROLES.ADMIN));

// Overview stats
router.get('/overview', adminController.getOverviewStats);

// Applicants & Registrations
router.get('/registrations', adminController.getApplicants);
router.get('/referrals', adminController.getReferralAnalytics);
router.get('/registrations/export-csv', adminController.exportApplicantsCsv);
router.patch(
  '/registrations/:id/status',
  validate({ params: idParamSchema, body: updateApplicantStatusSchema }),
  adminController.updateApplicantStatus
);
router.post(
  '/registrations/:id/approve-payment',
  validate({ params: idParamSchema, body: approvePaymentSchema }),
  adminController.approvePayment
);

// Course & Curriculum settings
router.get('/courses', adminController.getAllCoursesAdmin);
router.patch(
  '/courses/:id',
  validate({ params: idParamSchema, body: updateCourseSchema }),
  adminController.updateCourse
);
router.patch(
  '/courses/:id/toggle-registration',
  validate({ params: idParamSchema }),
  adminController.toggleCourseRegistration
);

// Hero Announcement settings
router.get('/announcement', adminController.getAnnouncementSettings);
router.put(
  '/announcement',
  validate({ body: updateAnnouncementSchema }),
  adminController.updateAnnouncementSettings
);

// Lessons (Drip release)
router.get(
  '/courses/:courseId/lessons',
  validate({ params: courseIdParamSchema }),
  adminController.getLessonsForCourse
);
router.post('/lessons', validate({ body: createLessonSchema }), adminController.createLesson);
router.put(
  '/lessons/:id',
  validate({ params: idParamSchema, body: updateLessonSchema }),
  adminController.updateLesson
);
router.patch(
  '/lessons/:id/toggle-publish',
  validate({ params: idParamSchema }),
  adminController.togglePublishLesson
);
router.delete('/lessons/:id', validate({ params: idParamSchema }), adminController.deleteLesson);

// Students & Sessions (Full 360 Management)
router.get('/students', adminController.getStudents);
router.get('/students/:id', validate({ params: idParamSchema }), adminController.getStudentDetails);
router.patch(
  '/students/:id',
  validate({ params: idParamSchema, body: updateStudentAdminSchema }),
  adminController.updateStudentAdmin
);
router.patch(
  '/students/:id/reset-session',
  validate({ params: idParamSchema }),
  adminController.resetStudentSession
);
router.patch(
  '/students/:id/toggle-active',
  validate({ params: idParamSchema }),
  adminController.toggleStudentActive
);

// Instructors Management (Admin-Created & Track-Scoped)
router.get('/instructors', adminController.getInstructors);
router.post(
  '/instructors',
  validate({ body: createInstructorSchema }),
  adminController.createInstructor
);
router.patch(
  '/instructors/:id',
  validate({ params: idParamSchema, body: updateInstructorSchema }),
  adminController.updateInstructor
);
router.patch(
  '/instructors/:id/reset-password',
  validate({ params: idParamSchema, body: resetPasswordSchema }),
  adminController.resetInstructorPassword
);
router.patch(
  '/instructors/:id/reset-session',
  validate({ params: idParamSchema }),
  adminController.resetInstructorSession
);
router.patch(
  '/instructors/:id/toggle-active',
  validate({ params: idParamSchema }),
  adminController.toggleInstructorActive
);
router.delete(
  '/instructors/:id',
  validate({ params: idParamSchema }),
  adminController.deleteInstructor
);

module.exports = router;
