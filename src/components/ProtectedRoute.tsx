import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import type { UserTier } from '../contexts/AuthContext';

interface Props {
  children: React.ReactNode;
  requiredTier?: UserTier;
}

export function ProtectedRoute({ children, requiredTier }: Props) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: '20px',
      }}>
        <div style={{
          width: 48,
          height: 48,
          borderRadius: '50%',
          border: '2px solid rgba(200,164,122,0.2)',
          borderTopColor: 'var(--e-gold)',
          animation: 'spin-slow 1s linear infinite',
        }} />
        <span style={{ fontSize: '0.8rem', color: 'var(--e-muted)', letterSpacing: '0.15em' }}>
          CARREGANDO
        </span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredTier === 'member' && user.tier !== 'member' && user.tier !== 'admin') {
    return <Navigate to="/portal" state={{ upgrade: true }} replace />;
  }

  if (requiredTier === 'admin' && user.tier !== 'admin') {
    return <Navigate to="/portal" replace />;
  }

  return <>{children}</>;
}
