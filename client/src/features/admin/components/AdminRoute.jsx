import RoleRoute from '@/components/auth/RoleRoute';

/**
 * Route protection guard for Admin dashboard.
 * Requires user to be authenticated AND have role === 'admin'.
 */
export default function AdminRoute({ children }) {
  return <RoleRoute allowedRoles={['admin']}>{children}</RoleRoute>;
}
