import api from '@/lib/axios';

/**
 * Instructor Portal API calls (track-scoped by backend RBAC).
 */

export const getInstructorDashboard = async () => {
  const { data } = await api.get('/instructor/dashboard');
  return data.data;
};

export const getInstructorCourses = async () => {
  const { data } = await api.get('/instructor/courses');
  return data.data.courses;
};

export const getInstructorStudents = async (params = {}) => {
  const { data } = await api.get('/instructor/students', { params });
  return data.data.students;
};

export const getStudentTrackProgress = async (studentId, courseId) => {
  const { data } = await api.get(`/instructor/students/${studentId}/course/${courseId}`);
  return data.data;
};

// Track-scoped Lessons adapter
export const getInstructorLessons = async (courseId) => {
  const { data } = await api.get(`/instructor/courses/${courseId}/lessons`);
  return data.data.lessons;
};

export const createInstructorLesson = async (payload) => {
  const { data } = await api.post('/instructor/lessons', payload);
  return data.data.lesson;
};

export const updateInstructorLesson = async (id, payload) => {
  const { data } = await api.put(`/instructor/lessons/${id}`, payload);
  return data.data.lesson;
};

export const toggleInstructorPublishLesson = async (id) => {
  const { data } = await api.patch(`/instructor/lessons/${id}/toggle-publish`);
  return data.data.lesson;
};

export const deleteInstructorLesson = async (id) => {
  const { data } = await api.delete(`/instructor/lessons/${id}`);
  return data;
};

// Track-scoped Tasks adapter
export const getInstructorTasks = async (courseId) => {
  const { data } = await api.get('/instructor/tasks', {
    params: courseId ? { courseId } : {},
  });
  return data.data.tasks;
};

export const createInstructorTask = async (payload) => {
  const { data } = await api.post('/instructor/tasks', payload);
  return data.data.task;
};

export const updateInstructorTask = async (taskId, payload) => {
  const { data } = await api.patch(`/instructor/tasks/${taskId}`, payload);
  return data.data.task;
};

export const deleteInstructorTask = async (taskId) => {
  const { data } = await api.delete(`/instructor/tasks/${taskId}`);
  return data.data;
};

export const getInstructorTaskSubmissions = async (taskId) => {
  const { data } = await api.get(`/instructor/tasks/${taskId}/submissions`);
  return data.data;
};

export const gradeInstructorSubmission = async (submissionId, payload) => {
  const { data } = await api.post(`/instructor/tasks/submissions/${submissionId}/grade`, payload);
  return data.data.submission;
};

// Track-scoped Assessments adapter
export const getInstructorAssessments = async (courseId) => {
  const { data } = await api.get('/instructor/assessments', {
    params: courseId ? { courseId } : {},
  });
  return data.data.assessments;
};

export const createInstructorAssessment = async (payload) => {
  const { data } = await api.post('/instructor/assessments', payload);
  return data.data.assessment;
};

export const updateInstructorAssessment = async (id, payload) => {
  const { data } = await api.patch(`/instructor/assessments/${id}`, payload);
  return data.data.assessment;
};

export const deleteInstructorAssessment = async (id) => {
  const { data } = await api.delete(`/instructor/assessments/${id}`);
  return data.data;
};

export const getInstructorAssessmentAttempts = async (id) => {
  const { data } = await api.get(`/instructor/assessments/${id}/attempts`);
  return data.data;
};
