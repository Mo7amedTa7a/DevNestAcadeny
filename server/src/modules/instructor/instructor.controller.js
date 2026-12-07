const { asyncHandler } = require('../../utils/asyncHandler');
const { sendSuccess } = require('../../utils/apiResponse');
const instructorService = require('./instructor.service');

const getDashboard = asyncHandler(async (req, res) => {
  const data = await instructorService.getDashboard(req.user);
  sendSuccess(res, 'Instructor dashboard loaded', data);
});

const getMyCourses = asyncHandler(async (req, res) => {
  const courses = await instructorService.getMyCourses(req.user);
  sendSuccess(res, 'Assigned courses retrieved', { courses });
});

const getTrackStudents = asyncHandler(async (req, res) => {
  const students = await instructorService.getTrackStudents(req.user, req.query);
  sendSuccess(res, 'Track students retrieved', { students });
});

const getStudentTrackProgress = asyncHandler(async (req, res) => {
  const data = await instructorService.getStudentTrackProgress(
    req.user,
    req.params.studentId,
    req.params.courseId
  );
  sendSuccess(res, 'Student track progress retrieved', data);
});

// Lessons
const getLessons = asyncHandler(async (req, res) => {
  const lessons = await instructorService.getLessonsForCourse(req.user, req.params.courseId);
  sendSuccess(res, 'Lessons retrieved', { lessons });
});

const createLesson = asyncHandler(async (req, res) => {
  const lesson = await instructorService.createLesson(req.user, req.body);
  sendSuccess(res, 'تم إنشاء المحاضرة بنجاح', { lesson }, 201);
});

const updateLesson = asyncHandler(async (req, res) => {
  const lesson = await instructorService.updateLesson(req.user, req.params.id, req.body);
  sendSuccess(res, 'تم تحديث المحاضرة بنجاح', { lesson });
});

const togglePublishLesson = asyncHandler(async (req, res) => {
  const lesson = await instructorService.togglePublishLesson(req.user, req.params.id);
  const statusStr = lesson.isPublished ? 'منشورة الآن' : 'غير منشورة (مسودة)';
  sendSuccess(res, `تم تغيير حالة المحاضرة إلى: ${statusStr}`, { lesson });
});

const deleteLesson = asyncHandler(async (req, res) => {
  const result = await instructorService.deleteLesson(req.user, req.params.id);
  sendSuccess(res, result.message);
});

// Tasks & Code Reviews
const getTasks = asyncHandler(async (req, res) => {
  const tasks = await instructorService.getTasks(req.user, req.query.courseId);
  sendSuccess(res, 'Track tasks retrieved', { tasks });
});

const createTask = asyncHandler(async (req, res) => {
  const task = await instructorService.createTask(req.user, req.body);
  sendSuccess(res, 'تم إنشاء المهمة بنجاح', { task }, 201);
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await instructorService.updateTask(req.user, req.params.id, req.body);
  sendSuccess(res, 'تم تحديث المهمة بنجاح', { task });
});

const deleteTask = asyncHandler(async (req, res) => {
  const result = await instructorService.deleteTask(req.user, req.params.id);
  sendSuccess(res, result.message, result);
});

const getTaskSubmissions = asyncHandler(async (req, res) => {
  const data = await instructorService.getTaskSubmissions(req.user, req.params.id);
  sendSuccess(res, 'Task submissions retrieved', data);
});

const gradeSubmission = asyncHandler(async (req, res) => {
  const submission = await instructorService.gradeSubmission(
    req.user,
    req.params.submissionId,
    req.body
  );
  sendSuccess(res, 'تم تقييم المهمة وحفظ الملاحظات بنجاح', { submission });
});

// Assessments & Results
const getAssessments = asyncHandler(async (req, res) => {
  const assessments = await instructorService.getAssessments(req.user, req.query.courseId);
  sendSuccess(res, 'Track assessments retrieved', { assessments });
});

const createAssessment = asyncHandler(async (req, res) => {
  const assessment = await instructorService.createAssessment(req.user, req.body);
  sendSuccess(res, 'تم إنشاء الاختبار بنجاح', { assessment }, 201);
});

const updateAssessment = asyncHandler(async (req, res) => {
  const assessment = await instructorService.updateAssessment(req.user, req.params.id, req.body);
  sendSuccess(res, 'تم تحديث الاختبار بنجاح', { assessment });
});

const deleteAssessment = asyncHandler(async (req, res) => {
  const result = await instructorService.deleteAssessment(req.user, req.params.id);
  sendSuccess(res, result.message, result);
});

const getAssessmentAttempts = asyncHandler(async (req, res) => {
  const data = await instructorService.getAssessmentAttempts(req.user, req.params.id);
  sendSuccess(res, 'Assessment attempts retrieved', data);
});

module.exports = {
  getDashboard,
  getMyCourses,
  getTrackStudents,
  getStudentTrackProgress,
  getLessons,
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
