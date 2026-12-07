import { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { ArrowLeft, Sun, Moon } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '@/app/ThemeContext';
import { getHomePathForRole } from '@/lib/helpers';
import LoginForm from '../components/LoginForm';
import { Skeleton } from '@/components/ui';
import styles from './LoginPage.module.css';

/**
 * DevNest Academy -Login Page.
 * Full-page centered login with architectural grid backdrop, Route-style top navigation pill,
 * and smooth entrance motion.
 */
export default function LoginPage() {
  const { login, isAuthenticated, isLoading: authLoading, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (authLoading) {
    return (
      <div className={styles.page}>
        <Skeleton variant="card" width="420px" height="380px" />
      </div>
    );
  }

  if (isAuthenticated && user) {
    return <Navigate to={getHomePathForRole(user.role)} replace />;
  }

  const handleLogin = async (identifier, password) => {
    setIsSubmitting(true);
    try {
      await login(identifier, password);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.gridBackdrop} aria-hidden="true" />
      <div className={styles.glowAccent} aria-hidden="true" />
      <div className={styles.watermarkWord} aria-hidden="true">
        DEVNEST
      </div>

      {/* Top Navigation Pill Bar */}
      <div className={styles.topUtilityBar}>
        <button
          type="button"
          onClick={toggleTheme}
          className={styles.themeBtn}
          aria-label={theme === 'dark' ? 'التبديل للوضع النهاري' : 'التبديل للوضع الليلي'}
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        <Link to="/" className={styles.backHomePill}>
          <span>العودة للرئيسية</span>
          <ArrowLeft size={15} />
        </Link>
      </div>

      <div className="heroEnter">
        <LoginForm onSubmit={handleLogin} isLoading={isSubmitting} />
      </div>
    </div>
  );
}
