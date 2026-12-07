import { Link } from 'react-router-dom';
import {
  ArrowUp,
  MessageCircle,
  LogIn,
  Sparkles,
  Code2,
  Compass,
  PhoneCall,
} from 'lucide-react';
import { Logo, PillCTA } from '@/components/ui';
import { useScrollDirection } from '@/lib/useMotion';
import styles from './Footer.module.css';

/**
 * Global Landing Page Footer -Route-Inspired Architecture:
 * - Pre-footer Royal Blue Conversion Banner with inverted white PillCTA
 * - Multi-column navigation & direct support links with circular badges
 * - Giant full-width gradient-faded "DEVNEST" architectural watermark
 * - Floating circular Back-to-Top button
 */
export default function Footer({ onOpenRegistration, isRegistrationOpen }) {
  const { showBackToTop } = useScrollDirection(500);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className={styles.footerSection}>
      {/* Pre-Footer Royal Blue Conversion Banner (Route App/Step Banner Style) */}
      <div className={styles.bannerWrapper}>
        <div className={styles.conversionBanner}>
          <div className={styles.bannerOrbLeft} aria-hidden="true" />
          <div className={styles.bannerOrbRight} aria-hidden="true" />

          <div className={styles.bannerTextCol}>
            <span className={styles.bannerEyebrow}>
              <Sparkles size={13} />
              <span>الدفعة الأولى 2026</span>
            </span>
            <h2 className={styles.bannerTitle}>كل حاجة بتبدأ بخطوة</h2>
            <p className={styles.bannerDesc}>
              انضم لمعسكر Front-End بتطبيق عملي ومراجعات كود فردية 1:1.
            </p>
          </div>

          <div className={styles.bannerCtaCol}>
            {isRegistrationOpen ? (
              <PillCTA variant="inverted" size="lg" onClick={onOpenRegistration}>
                احجز مقعدك الآن
              </PillCTA>
            ) : (
              <PillCTA variant="inverted" size="lg" href="#tracks">
                استعرض المسارات الهندسية
              </PillCTA>
            )}

            <a
              href="https://wa.me/201014176434"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.bannerWhatsappPill}
            >
              <MessageCircle size={17} />
              <span>تحدث مع مستشار القبول</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Footer Surface */}
      <div className={styles.footerBody}>
        <div className={styles.container}>
          <div className={styles.topGrid}>
            {/* Brand Column */}
            <div className={styles.brandCol}>
              <Logo size="md" />
              <p className={styles.brandDesc}>
                أكاديمية برمجية عملية تؤهل مهندسي البرمجيات لسوق العمل الحقيقي.
              </p>
              <div className={styles.badgeRow} dir="ltr">
                <span className={styles.tag}>#CleanCode</span>
                <span className={styles.tag}>#FrontEnd</span>
                <span className={styles.tag}>#MERN</span>
                <span className={styles.tag}>#AI_ML</span>
                <span className={styles.tag}>#QA_Testing</span>
              </div>
            </div>

            {/* Explore Academy Links */}
            <div className={styles.linksCol}>
              <h4 className={styles.colTitle}>استكشف الأكاديمية</h4>
              <ul className={styles.linksList}>
                <li>
                  <a href="#tracks">
                    <Compass size={14} />
                    <span>المسارات الهندسية</span>
                  </a>
                </li>
                <li>
                  <a href="#why-us">
                    <Code2 size={14} />
                    <span>مميزات الأكاديمية</span>
                  </a>
                </li>
                <li>
                  <a href="#roadmap">
                    <span>خريطة المناهج</span>
                  </a>
                </li>
                <li>
                  <a href="#projects">
                    <span>مشاريع الطلاب</span>
                  </a>
                </li>
                <li>
                  <a href="#faq">
                    <span>الأسئلة الشائعة</span>
                  </a>
                </li>
              </ul>
            </div>

            {/* Student Portal & Support */}
            <div className={styles.linksCol}>
              <h4 className={styles.colTitle}>بوابة الطلاب والدعم</h4>
              <ul className={styles.linksList}>
                <li>
                  <Link to="/login">
                    <span className={styles.iconCircle}>
                      <LogIn size={13} />
                    </span>
                    <span>تسجيل الدخول بكود الطالب</span>
                  </Link>
                </li>
                {isRegistrationOpen && (
                  <li>
                    <button type="button" onClick={onOpenRegistration} className={styles.textBtn}>
                      <span className={styles.iconCircle}>
                        <Sparkles size={13} />
                      </span>
                      <span>التقديم في الدفعة الجديدة</span>
                    </button>
                  </li>
                )}
                <li>
                  <a
                    href="https://wa.me/201014176434"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className={styles.iconCircleGreen}>
                      <PhoneCall size={13} />
                    </span>
                    <span>واتساب:</span>
                    <span dir="ltr" className={styles.whatsappNum}>
                      +20 101 417 6434
                    </span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Hairline Copyright Bar */}
          <div className={styles.bottomBar}>
            <p className={styles.copyright}>
              جميع الحقوق محفوظة © {new Date().getFullYear()} -{' '}
              <strong dir="ltr">DevNest Academy</strong>
            </p>
            <div className={styles.legalLinks}>
              <span>سياسة الخصوصية والأمان</span>
              <span>•</span>
              <span>شروط الاستخدام</span>
            </div>
          </div>
        </div>

        {/* Giant Gradient-Faded DEVNEST Bottom Architectural Watermark (Route Footer Signature) */}
        <div className={styles.bottomWatermark} aria-hidden="true">
          <span>DEVNEST</span>
        </div>
      </div>

      {/* Floating Circular Back-to-Top Button */}
      <button
        type="button"
        onClick={scrollToTop}
        className={`${styles.backToTop} ${showBackToTop ? styles['backToTop--visible'] : ''}`}
        aria-label="العودة للأعلى"
        title="العودة للأعلى"
      >
        <ArrowUp size={20} strokeWidth={2.5} />
      </button>
    </footer>
  );
}
