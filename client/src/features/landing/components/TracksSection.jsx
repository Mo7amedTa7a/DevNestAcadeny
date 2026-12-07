import { useState } from 'react';
import { Clock, ChevronDown } from 'lucide-react';
import { PillCTA, CourseVisualBanner } from '@/components/ui';
import { useScrollReveal, useTiltCard } from '@/lib/useMotion';
import { splitBidiTitle } from '@/lib/helpers';
import styles from './TracksSection.module.css';

const TRACK_VISUAL_LABEL = {
  'frontend-development': 'FRONT-END TRACK',
  'backend-development': 'BACK-END TRACK',
  'fullstack-development': 'FULL-STACK MERN',
  'ai-machine-learning': 'AI & ML LABS',
  'data-analysis': 'DATA & BI SUITE',
  'software-testing-qa': 'QA AUTOMATION',
};

const CATEGORIES = [
  { id: 'all', label: 'جميع المسارات' },
  { id: 'web', label: 'تطوير الويب' },
  { id: 'ai-data', label: 'الذكاء والبيانات' },
  { id: 'qa', label: 'اختبار الجودة' },
];

/**
 * Clean, Route-Inspired 3D-Tilt Track Card with minimal, scannable copy.
 */
function TrackCardItem({
  course,
  index,
  isVisible,
  onSelectCourseForRegister,
  onSelectCourseForRoadmap,
}) {
  const { cardRef, tiltHandlers } = useTiltCard({ maxRotate: 4.5, scale: 1.015 });
  const isOpen = course.isRegistrationOpen;
  const visualTag = TRACK_VISUAL_LABEL[course.slug] || 'DEVNEST TRACK';
  const { main, paren } = splitBidiTitle(course.title);
  const shortDuration = course.duration ? course.duration.split('(')[0].trim() : '4 أشهر';

  return (
    <article
      ref={cardRef}
      {...tiltHandlers}
      style={{ '--stagger': index % 3 }}
      data-visible={isVisible}
      className={`${styles.trackCard} group-card-hover ${isOpen ? styles['trackCard--active'] : styles['trackCard--closed']
        } revealTarget`}
    >
      <div className={styles.cardGlint} aria-hidden="true" />

      {/* Top Route-Style Frosted Banner + 3D Artwork */}
      <CourseVisualBanner
        slug={course.slug}
        isOpen={isOpen}
        variant="card"
        trackLabel={visualTag}
      />

      {/* Minimal Card Body */}
      <div className={styles.cardBody}>
        <h3 className={styles.trackTitle}>
          <span>{main}</span>
          {paren && (
            <>
              {' '}
              <bdi dir="ltr" className={styles.trackTitleParen}>
                {paren}
              </bdi>
            </>
          )}
        </h3>

        {/* Clean Metadata Row (No redundant text wall or duplicate badge list) */}
        <div className={styles.metaRow}>
          <span className={styles.metaChip}>
            <Clock size={13} className={styles.metaIcon} />
            <strong>{shortDuration}</strong>
          </span>
          <span className={styles.metaChip}>
            <span>{isOpen ? 'دفعة 2026' : 'قيد الإعداد'}</span>
          </span>
        </div>

        {/* Footer CTAs */}
        <div className={styles.cardFooter}>
          {isOpen ? (
            <div className={styles.actionsOpen}>
              <PillCTA
                variant="primary"
                size="sm"
                onClick={() => onSelectCourseForRegister(course)}
                className={styles.fullPill}
              >
                التفاصيل والتسجيل
              </PillCTA>
              <button
                type="button"
                className={styles.syllabusBtn}
                onClick={() => {
                  onSelectCourseForRoadmap(course);
                  const el = document.getElementById('roadmap');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <span>المنهج</span>
                <ChevronDown size={14} />
              </button>
            </div>
          ) : (
            <div className={styles.actionsClosed}>
              <button
                type="button"
                className={styles.exploreOutlinePill}
                onClick={() => {
                  onSelectCourseForRoadmap(course);
                  const el = document.getElementById('roadmap');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <span>استعراض المنهج</span>
                <ChevronDown size={15} />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export default function TracksSection({
  courses = [],
  onSelectCourseForRegister,
  onSelectCourseForRoadmap,
}) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [sectionRef, isVisible] = useScrollReveal({ threshold: 0.08 });

  const filteredCourses = courses.filter((c) => {
    if (activeCategory === 'all') return true;
    if (activeCategory === 'web') {
      return ['frontend-development', 'backend-development', 'fullstack-development'].includes(
        c.slug
      );
    }
    if (activeCategory === 'ai-data') {
      return ['ai-machine-learning', 'data-analysis'].includes(c.slug);
    }
    if (activeCategory === 'qa') {
      return ['software-testing-qa'].includes(c.slug);
    }
    return true;
  });

  return (
    <section id="tracks" ref={sectionRef} className={styles.section}>
      <div className={styles.container}>
        {/* Minimal Section Header */}
        <div
          className={`${styles.header} revealTarget`}
          data-visible={isVisible}
          style={{ '--stagger': 0 }}
        >
          <span className={styles.tagline}>المسارات المعتمدة</span>
          <h2 className={styles.title}>اختر مسارك الهندسي</h2>
        </div>

        {/* Category Filter Pills */}
        <div
          className={`${styles.categoriesBar} revealTarget`}
          data-visible={isVisible}
          style={{ '--stagger': 1 }}
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`${styles.catBtn} ${activeCategory === cat.id ? styles['catBtn--active'] : ''
                }`}
              onClick={() => setActiveCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* 3-Column 3D Tilt Grid */}
        <div className={styles.grid}>
          {filteredCourses.map((course, idx) => (
            <TrackCardItem
              key={course._id || course.slug}
              course={course}
              index={idx}
              isVisible={isVisible}
              onSelectCourseForRegister={onSelectCourseForRegister}
              onSelectCourseForRoadmap={onSelectCourseForRoadmap}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
