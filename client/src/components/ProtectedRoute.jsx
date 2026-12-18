import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// roles is optional: <ProtectedRoute roles={['admin']}> limits a page to admins
export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="center-screen mono">loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}