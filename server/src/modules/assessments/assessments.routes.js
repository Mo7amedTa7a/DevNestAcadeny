const { Router } = require('express');
const { protect } = require('../../middlewares/auth.middleware');
const { validate } = require('../../middlewares/validate.middleware');
const {
  submitAnswersSchema,
  logViolationSchema,
  assessmentIdParamSchema,
  attemptIdParamSchema,
} = require('./assessments.validation');
const assessmentsController = require('./assessments.controller');

const router = Router();

// Student assessment routes
router.use(protect);

router.get('/', assessmentsController.getStudentAssessments);
router.post(
  '/:id/start',
  validate({ params: assessmentIdParamSchema }),
  assessmentsController.startAssessmentAttempt
);
router.post(
  '/:attemptId/violation',
  validate({ params: attemptIdParamSchema, body: logViolationSchema }),
  assessmentsController.logViolation
);
router.post(
  '/:attemptId/submit',
  validate({ params: attemptIdParamSchema, body: submitAnswersSchema }),
  assessmentsController.submitAssessmentAttempt
);
router.get(
  '/:attemptId/review',
  validate({ params: attemptIdParamSchema }),
  assessmentsController.getAttemptReview
);

module.exports = router;
