const { Router } = require('express');
const { protect } = require('../../middlewares/auth.middleware');
const { requireRole } = require('../../middlewares/rbac.middleware');
const { validate } = require('../../middlewares/validate.middleware');
const { ROLES } = require('../../utils/constants');
const { createLessonSchema, updateLessonSchema } = require('../admin/admin.validation');
const {
  createTaskSchema,
  updateTaskSchema,
  gradeSubmissionSchema,
} = require('../tasks/tasks.validation');
const {
  createAssessmentSchema,
  updateAssessmentSchema,
} = require('../assessments/assessments.validation');
const {
  courseParamSchema,
  idParamSchema,
  studentTrackParamSchema,
} = require('./instructor.validation');
const instructorController = require('./instructor.controller');

const router = Router();

// All Instructor Portal routes require authentication as instructor or admin
router.use(protect, requireRole(ROLES.INSTRUCTOR, ROLES.ADMIN));

// Overview & Assigned Courses
router.get('/dashboard', instructorController.getDashboard);
router.get('/courses', instructorController.getMyCourses);

// Track Students & Individual Progress
router.get('/students', instructorController.getTrackStudents);
router.get(
  '/students/:studentId/course/:courseId',
  validate({ params: studentTrackParamSchema }),
  instructorController.getStudentTrackProgress
);

// Lessons (Track-scoped Drip Content)
router.get(
  '/courses/:courseId/lessons',
  validate({ params: courseParamSchema }),
  instructorController.getLessons
);
router.post(
  '/lessons',
  validate({ body: createLessonSchema }),
  instructorController.createLesson
);
router.put(
  '/lessons/:id',
  validate({ params: idParamSchema, body: updateLessonSchema }),
  instructorController.updateLesson
);
router.patch(
  '/lessons/:id/toggle-publish',
  validate({ params: idParamSchema }),
  instructorController.togglePublishLesson
);
router.delete(
  '/lessons/:id',
  validate({ params: idParamSchema }),
  instructorController.deleteLesson
);

// Tasks & 1:1 Code Reviews (Track-scoped)
router.get('/tasks', instructorController.getTasks);
router.post(
  '/tasks',
  validate({ body: createTaskSchema }),
  instructorController.createTask
);
router.patch(
  '/tasks/:id',
  validate({ params: idParamSchema, body: updateTaskSchema }),
  instructorController.updateTask
);
router.delete(
  '/tasks/:id',
  validate({ params: idParamSchema }),
  instructorController.deleteTask
);
router.get(
  '/tasks/:id/submissions',
  validate({ params: idParamSchema }),
  instructorController.getTaskSubmissions
);
router.post(
  '/tasks/submissions/:submissionId/grade',
  validate({ body: gradeSubmissionSchema }),
  instructorController.gradeSubmission
);

// Assessments & Exam Attempts (Track-scoped)
router.get('/assessments', instructorController.getAssessments);
router.post(
  '/assessments',
  validate({ body: createAssessmentSchema }),
  instructorController.createAssessment
);
router.patch(
  '/assessments/:id',
  validate({ params: idParamSchema, body: updateAssessmentSchema }),
  instructorController.updateAssessment
);
router.delete(
  '/assessments/:id',
  validate({ params: idParamSchema }),
  instructorController.deleteAssessment
);
router.get(
  '/assessments/:id/attempts',
  validate({ params: idParamSchema }),
  instructorController.getAssessmentAttempts
);

module.exports = router;
