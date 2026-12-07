import {
  Megaphone,
  Star,
  Layout,
  Server,
  Globe,
  Bot,
  BarChart3,
  CheckSquare,
  Compass,
} from 'lucide-react';
import { PillCTA } from '@/components/ui';
import styles from './HeroSection.module.css';

/**
 * Clean, Route-Inspired Minimal Hero Section:
 * - Compact admin-controlled announcement pill
 * - 5-star eyebrow badge
 * - Concise high-impact headline & 1-line subtitle
 * - Dual signature Pill CTAs
 * - Faint architectural DEVNEST watermark + Track Availability Strip
 */
export default function HeroSection({
  announcement,
  onOpenRegistration,
  onOpenCourseRegistration,
}) {
  const tracksList = [
    { label: 'Front-End • متاح الآن', icon: <Layout size={14} />, isOpen: true },
    { label: 'Back-End', icon: <Server size={14} />, isOpen: false },
    { label: 'Full-Stack', icon: <Globe size={14} />, isOpen: false },
    { label: 'AI & ML', icon: <Bot size={14} />, isOpen: false },
    { label: 'Data Analysis', icon: <BarChart3 size={14} />, isOpen: false },
    { label: 'QA Testing', icon: <CheckSquare size={14} />, isOpen: false },
  ];

  const showAnnouncement = announcement ? announcement.isEnabled !== false : true;

  const handleAnnouncementClick = () => {
    if (!announcement) {
      onOpenRegistration();
      return;
    }

    if (announcement.mode === 'course' && announcement.courseSlug) {
      if (onOpenCourseRegistration) {
        onOpenCourseRegistration(announcement.courseSlug);
      } else {
        onOpenRegistration();
      }
    } else if (announcement.buttonLink && announcement.buttonLink.startsWith('#')) {
      const el = document.querySelector(announcement.buttonLink);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else if (announcement.buttonLink) {
      window.location.href = announcement.buttonLink;
    } else {
      onOpenRegistration();
    }
  };

  return (
    <section id="top" className={styles.hero}>
      {/* Ambient Radial Lighting & Subtle Architectural Watermark */}
      <div className={styles.ambientGlow} aria-hidden="true" />
      <div className={styles.gridBackdrop} aria-hidden="true" />
      <div className={styles.watermarkLayer} aria-hidden="true">
        <span className={styles.watermarkWord}>DEVNEST</span>
      </div>

      <div className={styles.container}>
        {/* Compact 1-Line Official Announcement Pill */}
        {showAnnouncement && (
          <div className={`${styles.officialAnnouncement} heroEnter`}>
            <div className={styles.announcementBadge}>
              <span className={styles.pulseDot} aria-hidden="true" />
              <Megaphone size={13} />
              <span>{announcement?.badge || 'الدفعة الأولى 2026'}</span>
            </div>

            <p className={styles.announcementTitle}>
              {announcement?.title || (
                <>
                  التسجيل مفتوح الآن في{' '}
                  <strong className={styles.highlightText}>
                    معسكر تطوير الواجهات الأمامية (Front-End)
                  </strong>
                </>
              )}
            </p>

            <PillCTA
              variant="primary"
              size="sm"
              onClick={handleAnnouncementClick}
              className={styles.announcementCta}
            >
              {announcement?.buttonText?.replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '').trim() ||
                'سجّل مقعدك'}
            </PillCTA>
          </div>
        )}

        {/* Concise Starred Eyebrow */}
        <div className={`${styles.eyebrowRow} heroEnter heroEnterDelay1`}>
          <div className={styles.starsGroup} aria-hidden="true">
            {[0, 1, 2, 3, 4].map((starIdx) => (
              <Star key={starIdx} size={14} className={styles.starIcon} fill="currentColor" />
            ))}
          </div>
          <span className={styles.eyebrowText}>تدريب عملي ومراجعات كود فردية 1:1</span>
        </div>

        {/* High-Impact Punchy Headline */}
        <h1 className={`${styles.title} heroEnter heroEnterDelay2`}>
          من أول سطر كود
          <span className={styles.titleAccent}> للاحتراف في سوق العمل</span>
        </h1>

        {/* Ultra-Clean 1-Line Subtitle */}
        <p className={`${styles.subtitle} heroEnter heroEnterDelay3`}>
          معسكرات برمجية تطبيقية بدون حشو نظري - مشاريع حقيقية ومراجعة كود سطر بسطر.
        </p>

        {/* Dual Pill CTA Row */}
        <div className={`${styles.actions} heroEnter heroEnterDelay4`}>
          <PillCTA variant="primary" size="lg" onClick={onOpenRegistration}>
            سجل في معسكر Front-End
          </PillCTA>

          <a href="#tracks" className={styles.secondaryPillLink}>
            <span className={styles.secondaryDisc}>
              <Compass size={18} />
            </span>
            <span>استكشف المسارات</span>
          </a>
        </div>

        {/* Clean Compact Track Availability Strip */}
        <div className={`${styles.tracksStatusStrip} heroEnter heroEnterDelay5`}>
          <div className={styles.tracksPills}>
            {tracksList.map((track, idx) => (
              <a
                key={idx}
                href="#tracks"
                className={`${styles.trackPill} ${track.isOpen ? styles['trackPill--open'] : ''}`}
              >
                <span className={styles.trackPillIcon}>{track.icon}</span>
                <span>{track.label}</span>
                {!track.isOpen && <span className={styles.soonChip}>قريباً</span>}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
