import AdminTasksPage from '@/features/admin/pages/AdminTasksPage';
import {
  getInstructorTasks,
  createInstructorTask,
  updateInstructorTask,
  deleteInstructorTask,
  getInstructorTaskSubmissions,
  gradeInstructorSubmission,
} from '../api/instructor.api';

const instructorTasksAdapter = {
  getTasks: getInstructorTasks,
  createTask: createInstructorTask,
  updateTask: updateInstructorTask,
  deleteTask: deleteInstructorTask,
  getSubmissions: getInstructorTaskSubmissions,
  gradeSubmission: gradeInstructorSubmission,
};

export default function InstructorTasksPage() {
  return <AdminTasksPage apiAdapter={instructorTasksAdapter} />;
}
