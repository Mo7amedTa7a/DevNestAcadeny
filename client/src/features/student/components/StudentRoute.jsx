import RoleRoute from '@/components/auth/RoleRoute';

/**
 * Route protection guard for Student portal.
 * Allows authenticated students and admins.
 */
export default function StudentRoute({ children }) {
  return <RoleRoute allowedRoles={['student', 'admin']}>{children}</RoleRoute>;
}
