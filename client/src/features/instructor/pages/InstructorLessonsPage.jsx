import AdminLessonsPage from '@/features/admin/pages/AdminLessonsPage';
import {
  getInstructorLessons,
  createInstructorLesson,
  updateInstructorLesson,
  toggleInstructorPublishLesson,
  deleteInstructorLesson,
} from '../api/instructor.api';

const instructorLessonsAdapter = {
  getLessons: getInstructorLessons,
  createLesson: createInstructorLesson,
  updateLesson: updateInstructorLesson,
  togglePublish: toggleInstructorPublishLesson,
  removeLesson: deleteInstructorLesson,
};

export default function InstructorLessonsPage() {
  return <AdminLessonsPage apiAdapter={instructorLessonsAdapter} />;
}
