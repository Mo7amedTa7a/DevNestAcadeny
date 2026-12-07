import {
  Play,
  Check,
  GitBranch,
  Video,
  Trophy,
  Sparkles,
  Calendar,
  Code2,
  ShieldCheck,
} from 'lucide-react';
import { useScrollReveal, useCountUp } from '@/lib/useMotion';
import styles from './ValuePropSection.module.css';

/**
 * Route-Inspired Asymmetric Trust & Experience Bento Grid (Minimal Scannable Copy)
 */
export default function ValuePropSection() {
  const [sectionRef, isVisible] = useScrollReveal({ threshold: 0.1 });

  const tracksCount = useCountUp(6, isVisible, 1000);
  const lecturesCount = useCountUp(48, isVisible, 1300);
  const yearsCount = useCountUp(6, isVisible, 1000);

  const workflowChips = [
    { text: 'Clean Code', accent: 'cyan' },
    { text: 'Git PRs', accent: 'light' },
    { text: 'AI Workflows', accent: 'violet' },
    { text: 'React 19', accent: 'cyan' },
    { text: 'REST APIs', accent: 'light' },
    { text: 'Architecture', accent: 'emerald' },
  ];

  return (
    <section id="why-us" ref={sectionRef} className={styles.section}>
      <div className={styles.container}>
        {/* Minimal Section Header */}
        <div
          className={`${styles.header} revealTarget`}
          data-visible={isVisible}
          style={{ '--stagger': 0 }}
        >
          <span className={styles.tagline}>ليه DevNest Academy؟</span>
          <h2 className={styles.title}>أكاديمية تقدر تعتمد عليها</h2>
        </div>

        {/* ===== ROW 1: Route-Style 3-Column Trust Stats Bento ===== */}
        <div className={styles.trustBentoGrid}>
          {/* Stat Card 1 */}
          <div
            className={`${styles.bentoCard} noise-surface revealTarget`}
            data-visible={isVisible}
            style={{ '--stagger': 1 }}
          >
            <div className={styles.miniTilesCluster} dir="ltr" aria-hidden="true">
              {['HTML5', 'CSS3', 'Bootstrap', 'JS ES6+', 'React', 'Node', 'Python', 'QA'].map(
                (tech) => (
                  <span key={tech} className={styles.miniTechBadge}>
                    {tech}
                  </span>
                )
              )}
            </div>
            <div className={styles.statBlock}>
              <span className={styles.statNumber}>{tracksCount}</span>
              <h3 className={styles.statHeading}>مسارات هندسية متخصصة</h3>
            </div>
          </div>

          {/* Stat Card 2: Royal Blue Hero Bento */}
          <div
            className={`${styles.heroBlueBento} revealTarget`}
            data-visible={isVisible}
            style={{ '--stagger': 2 }}
          >
            <div className={styles.blueOrbTop} aria-hidden="true" />
            <div className={styles.blueCardTag} dir="ltr">
              <Code2 size={15} />
              <span>&lt;DN/&gt; Practice First</span>
            </div>
            <h3 className={styles.blueCardTitle}>
              تدريب عملي 100% بمشاريع حقيقية جاهزة للبورتفوليو
            </h3>
            <div className={styles.blueCardFooter}>
              <span className={styles.verifiedPill}>
                <ShieldCheck size={14} />
                <span>بوابة طلاب وامتحانات محمية</span>
              </span>
            </div>
          </div>

          {/* Stat Card 3: Dual Animated Counters */}
          <div
            className={`${styles.bentoCard} ${styles.binaryBento} noise-surface revealTarget`}
            data-visible={isVisible}
            style={{ '--stagger': 3 }}
          >
            <div className={styles.binaryBackdrop} aria-hidden="true" dir="ltr">
              01001101 01001111 01000100 01000101 01010010 01001110
            </div>
            <div className={styles.dualCounters}>
              <div className={styles.counterItem}>
                <span className={styles.statNumber}>+{lecturesCount}</span>
                <strong className={styles.counterLabel}>محاضرة تطبيقية تفاعلية</strong>
              </div>
              <div className={styles.counterDivider} />
              <div className={styles.counterItem}>
                <span className={styles.statNumber}>+{yearsCount}</span>
                <strong className={styles.counterLabel}>سنوات خبرة في سوق العمل</strong>
              </div>
            </div>
          </div>
        </div>

        {/* ===== ROW 2: Experience Bento ("دعم في كل خطوة") ===== */}
        <div className={styles.experienceSectionHeader}>
          <span className={styles.tagline}>تجربة التعلم</span>
          <h3 className={styles.expTitle}>دعم في كل خطوة</h3>
        </div>

        <div className={styles.experienceBentoGrid}>
          {/* 4 Mini UI Mockup Cards */}
          <div className={styles.mockupsGrid}>
            {/* Mockup 1: 1:1 Code Review */}
            <div
              className={`${styles.mockupCard} noise-surface revealTarget`}
              data-visible={isVisible}
              style={{ '--stagger': 2 }}
            >
              <div className={styles.mockupVisual}>
                <div className={styles.miniCodeCard} dir="ltr">
                  <div className={styles.miniCodeTop}>
                    <span>useCart.js</span>
                    <span className={styles.prTag}>PR #12</span>
                  </div>
                  <code>
                    <span className={styles.mcKw}>const</span> total = items.
                    <span className={styles.mcFn}>reduce</span>(...);
                  </code>
                </div>
                <div className={styles.mentorFloatBubble}>
                  <GitBranch size={13} />
                  <span>ممتاز! الكود نظيف </span>
                </div>
              </div>
              <div className={styles.mockupText}>
                <h4>مراجعات كود فردية 1:1</h4>
                <p>تقييم سطر بسطر عبر GitHub لكل مهمة.</p>
              </div>
            </div>

            {/* Mockup 2: Live Workshops */}
            <div
              className={`${styles.mockupCard} noise-surface revealTarget`}
              data-visible={isVisible}
              style={{ '--stagger': 3 }}
            >
              <div className={styles.mockupVisual}>
                <div className={styles.miniCalendarStrip}>
                  {['السبت', 'الأحد', 'الإثنين', 'الثلاثاء'].map((day, idx) => (
                    <span
                      key={day}
                      className={`${styles.calDay} ${idx === 2 ? styles['calDay--active'] : ''}`}
                    >
                      {day}
                    </span>
                  ))}
                </div>
                <div className={styles.liveSessionBox}>
                  <div className={styles.liveBoxTop}>
                    <span className={styles.liveBadge}>
                      <span className={styles.liveRedDot} />
                      <span>مباشر</span>
                    </span>
                    <Calendar size={14} className={styles.calIcon} />
                  </div>
                  <strong>ورشة حل المشكلات الأسبوعية</strong>
                </div>
              </div>
              <div className={styles.mockupText}>
                <h4>ورش عمل أسبوعية حية</h4>
                <p>تطبيق مباشر وإجابة فورية على استفساراتك.</p>
              </div>
            </div>

            {/* Mockup 3: Recorded Video Portal */}
            <div
              className={`${styles.mockupCard} noise-surface revealTarget`}
              data-visible={isVisible}
              style={{ '--stagger': 4 }}
            >
              <div className={styles.mockupVisual}>
                <div className={styles.miniPlayerCard}>
                  <div className={styles.miniPlayerRow}>
                    <span className={styles.playDisc}>
                      <Play size={13} fill="currentColor" />
                    </span>
                    <div className={styles.lessonMeta}>
                      <strong dir="ltr">03. React Hooks</strong>
                      <span>
                        <bdi dir="ltr">01:28:40</bdi> • HD
                      </span>
                    </div>
                    <Video size={15} className={styles.videoTint} />
                  </div>
                  <div className={styles.scrubTrack}>
                    <div className={styles.scrubFill} />
                  </div>
                </div>
              </div>
              <div className={styles.mockupText}>
                <h4>محاضرات مسجّلة ومحمية</h4>
                <p>مراجعة متاحة دائماً من لوحة الطالب.</p>
              </div>
            </div>

            {/* Mockup 4: Leaderboard & Updated Curriculum */}
            <div
              className={`${styles.mockupCard} noise-surface revealTarget`}
              data-visible={isVisible}
              style={{ '--stagger': 5 }}
            >
              <div className={styles.mockupVisual}>
                <div className={styles.cohortPillStack}>
                  <span className={styles.cohortPillFaded}>2025</span>
                  <span className={styles.cohortPillActive}>
                    <span>دفعة 2026</span>
                    <span className={styles.updatedBadge}>
                      <Check size={11} /> محدث
                    </span>
                  </span>
                </div>
                <div className={styles.miniRankBar}>
                  <Trophy size={16} className={styles.trophyGold} />
                  <span>المركز #1 • 980 نقطة</span>
                </div>
              </div>
              <div className={styles.mockupText}>
                <h4>تحديث مستمر ولوحة متصدرين</h4>
                <p>مناهج مواكبة للسوق ونظام نقاط تحفيزي.</p>
              </div>
            </div>
          </div>

          {/* Tall Deep-Blue Card */}
          <div
            className={`${styles.tallAiCard} revealTarget`}
            data-visible={isVisible}
            style={{ '--stagger': 4 }}
          >
            <div className={styles.tallCardGlow} aria-hidden="true" />
            <div className={styles.tallCardHeader}>
              <span className={styles.aiEyebrow}>
                <Sparkles size={13} />
                <span>جاهزية للمستقبل</span>
              </span>
              <h4 className={styles.tallTitle}>الذكاء الاصطناعي في كل مسار</h4>
              <p className={styles.tallDesc}>
                تدريب عملي على أحدث أدوات التطوير والـ AI Workflows في السوق.
              </p>
            </div>

            <div className={styles.tallPillsCluster} dir="ltr">
              {workflowChips.map((chip) => (
                <span
                  key={chip.text}
                  className={`${styles.tallChip} ${styles[`tallChip--${chip.accent}`]}`}
                >
                  {chip.text}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
