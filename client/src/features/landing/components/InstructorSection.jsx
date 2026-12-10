import { CheckCircle2, Code2, MessageCircle } from 'lucide-react';
import { PillCTA } from '@/components/ui';
import { useScrollReveal, useCountUp } from '@/lib/useMotion';
import styles from './InstructorSection.module.css';

/**
 * Mentorship & Academic Leadership Section - Concise & Scannable
 */
export default function InstructorSection() {
  const [sectionRef, isVisible] = useScrollReveal({ threshold: 0.12 });
  const yearsCount = useCountUp(6, isVisible, 1000);

  const highlights = [
    'مراجعات كود فردية 1:1 سطر بسطر عبر GitHub.',
    'توجيه مباشر وأسبوعي لحل المشكلات وبناء المعمارية.',
    'تجهيز السيرة الذاتية ومحاكاة المقابلات التقنية.',
  ];

  return (
    <section id="instructor" ref={sectionRef} className={styles.section}>
      <div className={styles.container}>
        <div
          className={`${styles.wrapper} noise-surface revealTarget`}
          data-visible={isVisible}
          style={{ '--stagger': 0 }}
        >
          {/* Architectural Framed Portrait */}
          <div className={styles.avatarCol}>
            <div className={styles.framedPortrait}>
              <div className={styles.frameGlow} aria-hidden="true" />
              <div className={styles.frameGrid} aria-hidden="true" />
              <span className={styles.codeBadge} dir="ltr">
                &lt;DN/&gt;
              </span>
              <span className={styles.roleRibbon} dir="ltr">
                Engineering Mentors
              </span>
            </div>

            <div className={styles.experiencePill}>
              <strong dir="ltr">+{yearsCount} سنوات</strong>
              <span>خبرة سوق العمل</span>
            </div>
          </div>

          {/* Concise Bio */}
          <div className={styles.bioContent}>
            <span className={styles.tagline}>الإشراف الأكاديمي</span>
            <h2 className={styles.name}>توجيه مباشر مع مهندسين محترفين</h2>
            <p className={styles.bioText}>
              مهندسو برمجيات ممارسون في سوق العمل، يرافقونك بالتطبيق المباشر ومراجعات الكود حتى
              امتلاك عقلية المهندس المحترف.
            </p>

            <div className={styles.highlightsList}>
              {highlights.map((h, i) => (
                <div key={i} className={styles.highlightItem}>
                  <span className={styles.checkDisc}>
                    <CheckCircle2 size={15} />
                  </span>
                  <span>{h}</span>
                </div>
              ))}
            </div>

            <div className={styles.ctaRow}>
              <PillCTA
                variant="outline"
                size="sm"
                href="https://wa.me/201014176434"
                target="_blank"
                rel="noopener noreferrer"
                icon={<MessageCircle size={15} />}
              >
                استشارة لاختيار مسارك
              </PillCTA>
              <a href="#tracks" className={styles.secondaryHint}>
                <Code2 size={15} />
                <span>المسارات الهندسية</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
