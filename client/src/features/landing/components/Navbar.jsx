import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Sun, Moon, LogIn } from 'lucide-react';
import { Logo, PillCTA } from '@/components/ui';
import { useTheme } from '@/app/ThemeContext';
import { useScrollDirection } from '@/lib/useMotion';
import styles from './Navbar.module.css';

/**
 * Smart Scroll-Aware Navbar inspired by Route's 3-column layout:
 * - Hides gently on fast scroll down, glides back immediately on scroll up
 * - Active section pill highlight
 * - Theme toggle (Light/Dark), Outline Login pill, and Signature PillCTA
 */
export default function Navbar({ onOpenRegistration, isRegistrationOpen, cohortName }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { isScrolled, isHidden, activeSection } = useScrollDirection(450);

  // Close mobile menu on Escape
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const navLinks = [
    { label: 'المسارات', href: '#tracks', id: 'tracks' },
    { label: 'عن الأكاديمية', href: '#why-us', id: 'why-us' },
    { label: 'المناهج', href: '#roadmap', id: 'roadmap' },
    { label: 'المشاريع', href: '#projects', id: 'projects' },
    { label: 'المدربون', href: '#instructor', id: 'instructor' },
    { label: 'الأسئلة', href: '#faq', id: 'faq' },
  ];

  const headerClasses = [
    styles.header,
    isScrolled ? styles['header--scrolled'] : '',
    isHidden && !mobileMenuOpen ? styles['header--hidden'] : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <header className={headerClasses}>
      <div className={styles.container}>
        {/* Start Column: Brand Logo */}
        <Link to="/" className={styles.brandLink} aria-label="DevNest Academy Home">
          <Logo size="md" />
        </Link>

        {/* Center Column: Desktop Navigation Links */}
        <nav className={styles.navDesktop} aria-label="التنقل الرئيسي">
          {navLinks.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                className={`${styles.navLink} ${isActive ? styles['navLink--active'] : ''}`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* End Column: Theme Toggle + Login Pill + Primary CTA */}
        <div className={styles.actions}>
          <button
            type="button"
            onClick={toggleTheme}
            className={styles.themeToggle}
            aria-label={theme === 'dark' ? 'التبديل للوضع النهاري' : 'التبديل للوضع الليلي'}
            title={theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'}
          >
            <span className={styles.themeIcon}>
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </span>
          </button>

          <Link to="/login" className={styles.loginPill}>
            <span>دخول الطلاب</span>
          </Link>

          {isRegistrationOpen && !mobileMenuOpen && (
            <PillCTA
              variant="primary"
              size="sm"
              onClick={onOpenRegistration}
              className={styles.ctaPill}
            >
              <span className={styles.pulseDot} aria-hidden="true" />
              <span>سجل الآن</span>
            </PillCTA>
          )}

          {/* Mobile Hamburger */}
          <button
            type="button"
            className={styles.mobileToggle}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown & Backdrop */}
      {mobileMenuOpen && (
        <>
          <div
            className={styles.mobileBackdrop}
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className={styles.mobileMenu}>
            <div className={styles.mobileLinksGrid}>
              {navLinks.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    className={`${styles.mobileNavLink} ${isActive ? styles['mobileNavLink--active'] : ''}`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.label}
                  </a>
                );
              })}
            </div>

            <div className={styles.mobileActions}>
              <Link
                to="/login"
                className={styles.mobileLoginBtn}
                onClick={() => setMobileMenuOpen(false)}
              >
                <LogIn size={16} />
                <span>تسجيل الدخول لبوابة الطلاب</span>
              </Link>

              {isRegistrationOpen && (
                <PillCTA
                  variant="primary"
                  size="md"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenRegistration();
                  }}
                  className={styles.mobileCtaPill}
                >
                  <span>
                    سجل مقعدك الآن
                    {cohortName ? ` -${cohortName.split('(')[0].trim()}` : ''}
                  </span>
                </PillCTA>
              )}
            </div>
          </div>
        </>
      )}
    </header>
  );
}
