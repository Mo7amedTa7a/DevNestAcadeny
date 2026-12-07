import RoleRoute from '@/components/auth/RoleRoute';

/**
 * Route protection guard for Instructor portal.
 * Allows authenticated instructors and admins.
 */
export default function InstructorRoute({ children }) {
  return <RoleRoute allowedRoles={['instructor', 'admin']}>{children}</RoleRoute>;
}
