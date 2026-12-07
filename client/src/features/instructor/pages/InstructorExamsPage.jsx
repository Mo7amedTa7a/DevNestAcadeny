import AdminExamsPage from '@/features/admin/pages/AdminExamsPage';
import {
  getInstructorAssessments,
  createInstructorAssessment,
  updateInstructorAssessment,
  deleteInstructorAssessment,
  getInstructorAssessmentAttempts,
} from '../api/instructor.api';

const instructorExamsAdapter = {
  getAssessments: getInstructorAssessments,
  createAssessment: createInstructorAssessment,
  updateAssessment: updateInstructorAssessment,
  deleteAssessment: deleteInstructorAssessment,
  getAttempts: getInstructorAssessmentAttempts,
};

export default function InstructorExamsPage() {
  return <AdminExamsPage apiAdapter={instructorExamsAdapter} />;
}
