import { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  ChevronRight,
  ChevronLeft,
  Menu,
  X,
  Sun,
  Moon,
  ExternalLink,
  LogOut,
} from 'lucide-react';
import { Logo, Badge, Button } from '@/components/ui';
import SEO from '@/components/seo/SEO';
import { useTheme } from '@/app/ThemeContext';
import styles from './DashboardShell.module.css';

/**
 * Shared Portal Shell for Admin, Instructor, and Student dashboards.
 * Provides consistent DevNest Light/Dark theming, RTL collapsible sidebar,
 * mobile drawer, and uniform topbar navigation.
 */
export default function DashboardShell({
  seoTitle = 'DevNest Academy',
  roleLabel = 'Portal',
  roleBadgeVariant = 'info',
  userName = 'User',
  userSubtitle = '',
  userCode = '',
  navItems = [],
  sidebarWidget = null,
  topbarStartContent = null,
  topbarEndContent = null,
  onLogout,
  children,
}) {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    return typeof window !== 'undefined' ? window.innerWidth > 768 : true;
  });

  useEffect(() => {
    if (window.innerWidth <= 768) {
      setIsSidebarOpen(false);
    }
  }, [location.pathname]);

  return (
    <>
      <SEO title={seoTitle} noIndex={true} />

      <div className={styles.wrapper}>
        {isSidebarOpen && (
          <div
            className={styles.backdrop}
            onClick={() => setIsSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Sidebar */}
        <aside className={`${styles.sidebar} ${isSidebarOpen ? '' : styles['sidebar--collapsed']}`}>
          <div className={styles.sidebarHeader}>
            <div className={styles.sidebarHeaderBrand}>
              <Logo size="sm" showText={isSidebarOpen} />
              {isSidebarOpen && roleLabel && (
                <Badge variant={roleBadgeVariant} size="sm" className={styles.roleBadge}>
                  {roleLabel}
                </Badge>
              )}
            </div>

            <button
              type="button"
              className={styles.mobileCloseBtn}
              onClick={() => setIsSidebarOpen(false)}
              aria-label="إغلاق القائمة"
            >
              <X size={20} />
            </button>
          </div>

          {isSidebarOpen && (
            <div className={styles.userCard}>
              <div className={styles.userAvatar}>
                {userName?.trim()?.slice(0, 1) || 'D'}
              </div>
              <div className={styles.userMeta}>
                <strong className={styles.userCardName}>{userName}</strong>
                {userCode && (
                  <span className={styles.userCodeBadge} dir="ltr">
                    {userCode}
                  </span>
                )}
                {userSubtitle && <span className={styles.userSubtitle}>{userSubtitle}</span>}
              </div>
            </div>
          )}

          {isSidebarOpen && sidebarWidget}

          <nav className={styles.nav} aria-label="القائمة الجانبية">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.exact}
                className={({ isActive }) =>
                  `${styles.navLink} ${isActive ? styles['navLink--active'] : ''}`
                }
              >
                <span className={styles.navIcon}>{item.icon}</span>
                {isSidebarOpen && (
                  <div className={styles.navContent}>
                    <span>{item.label}</span>
                    {item.badge && (
                      <Badge variant={item.badgeVariant || 'info'} size="sm" className={styles.navPill}>
                        {item.badge}
                      </Badge>
                    )}
                  </div>
                )}
              </NavLink>
            ))}
          </nav>

          <div className={styles.sidebarFooter}>
            <Link
              to="/"
              className={styles.homeShortcutLink}
              title="العودة للموقع الرئيسي"
            >
              <ExternalLink size={15} />
              {isSidebarOpen && <span>الموقع الرئيسي</span>}
            </Link>

            <button
              type="button"
              className={styles.toggleSidebarBtn}
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              title={isSidebarOpen ? 'طي القائمة' : 'توسيع القائمة'}
              aria-label={isSidebarOpen ? 'طي القائمة' : 'توسيع القائمة'}
            >
              {isSidebarOpen ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            </button>
          </div>
        </aside>

        {/* Main Container */}
        <div className={styles.mainContainer}>
          <header className={styles.topbar}>
            <div className={styles.topbarStart}>
              <button
                type="button"
                className={styles.mobileMenuBtn}
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                aria-label="فتح القائمة"
              >
                <Menu size={20} />
              </button>
              {topbarStartContent}
            </div>

            <div className={styles.topbarEnd}>
              {topbarEndContent}

              <button
                type="button"
                className={styles.themeToggleBtn}
                onClick={toggleTheme}
                title={theme === 'dark' ? 'التبديل للوضع النهاري' : 'التبديل للوضع الليلي'}
                aria-label={theme === 'dark' ? 'التبديل للوضع النهاري' : 'التبديل للوضع الليلي'}
              >
                {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
              </button>

              <Button
                variant="ghost"
                size="sm"
                onClick={onLogout}
                className={styles.logoutBtn}
                title="تسجيل الخروج"
                aria-label="تسجيل الخروج"
              >
                <LogOut size={15} />
                <span className={styles.logoutLabel}>خروج</span>
              </Button>
            </div>
          </header>

          <main className={styles.content}>{children}</main>
        </div>
      </div>
    </>
  );
}
