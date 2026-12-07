import { useState, useEffect } from 'react';
import {
  Layout,
  Server,
  Globe,
  Bot,
  BarChart3,
  CheckSquare,
  Clock,
  Compass,
  Check,
  FolderGit2,
} from 'lucide-react';
import { Badge, PillCTA } from '@/components/ui';
import { useScrollReveal } from '@/lib/useMotion';
import { splitBidiTitle } from '@/lib/helpers';
import styles from './RoadmapSection.module.css';

const TRACK_SHORT_LABELS = {
  'frontend-development': 'الواجهات الأمامية',
  'backend-development': 'الأنظمة الخلفية',
  'fullstack-development': 'الويب الشامل',
  'ai-machine-learning': 'الذكاء الاصطناعي',
  'data-analysis': 'تحليل البيانات',
  'software-testing-qa': 'اختبار البرمجيات',
};

const getTrackIcon = (slug) => {
  switch (slug) {
    case 'frontend-development':
      return <Layout size={16} />;
    case 'backend-development':
      return <Server size={16} />;
    case 'fullstack-development':
      return <Globe size={16} />;
    case 'ai-machine-learning':
      return <Bot size={16} />;
    case 'data-analysis':
      return <BarChart3 size={16} />;
    case 'software-testing-qa':
      return <CheckSquare size={16} />;
    default:
      return <Layout size={16} />;
  }
};

export default function RoadmapSection({
  courses = [],
  selectedCourse,
  onSelectCourse,
  onOpenRegistration,
}) {
  const [activeCourseSlug, setActiveCourseSlug] = useState('frontend-development');
  const [activeModuleIndex, setActiveModuleIndex] = useState(0);
  const [sectionRef, isVisible] = useScrollReveal({ threshold: 0.08 });

  useEffect(() => {
    if (selectedCourse?.slug) {
      setActiveCourseSlug(selectedCourse.slug);
      setActiveModuleIndex(0);
    }
  }, [selectedCourse]);

  const currentCourse =
    courses.find((c) => c.slug === activeCourseSlug) || courses[0] || selectedCourse;
  const modules = currentCourse?.roadmap || [];
  const currentModule = modules[activeModuleIndex] || modules[0];
  const isOpen = currentCourse?.isRegistrationOpen;

  const handleSwitchTrack = (slug) => {
    setActiveCourseSlug(slug);
    setActiveModuleIndex(0);
    const found = courses.find((c) => c.slug === slug);
    if (found && onSelectCourse) {
      onSelectCourse(found);
    }
  };

  return (
    <section id="roadmap" ref={sectionRef} className={styles.section}>
      <div className={styles.container}>
        {/* Minimal Header */}
        <div
          className={`${styles.header} revealTarget`}
          data-visible={isVisible}
          style={{ '--stagger': 0 }}
        >
          <span className={styles.tagline}>المناهج الدراسية</span>
          <h2 className={styles.title}>خريطة طريق كل مسار</h2>
        </div>

        {/* Track Selector Pills */}
        <div
          className={`${styles.trackPicker} revealTarget`}
          data-visible={isVisible}
          style={{ '--stagger': 1 }}
        >
          {courses.map((course) => {
            const isActive = course.slug === activeCourseSlug;
            const shortName =
              TRACK_SHORT_LABELS[course.slug] ||
              course.title.split('(')[0].replace('معسكر', '').trim();
            const courseIsOpen = course.isRegistrationOpen;

            return (
              <button
                key={course.slug}
                type="button"
                className={`${styles.trackBtn} ${isActive ? styles['trackBtn--active'] : ''}`}
                onClick={() => handleSwitchTrack(course.slug)}
              >
                <span>{getTrackIcon(course.slug)}</span>
                <span>{shortName}</span>
                {courseIsOpen && (
                  <span className={styles.openDot} title="متاح للتسجيل" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {/* Module Selector Tabs */}
        {modules.length > 0 && (
          <div
            className={`${styles.tabsWrapper} revealTarget`}
            data-visible={isVisible}
            style={{ '--stagger': 2 }}
          >
            <div className={styles.tabs}>
              {modules.map((mod, idx) => (
                <button
                  key={mod.moduleNumber || idx}
                  type="button"
                  className={`${styles.tabBtn} ${
                    idx === activeModuleIndex ? styles['tabBtn--active'] : ''
                  }`}
                  onClick={() => setActiveModuleIndex(idx)}
                >
                  <span className={styles.tabNumber}>
                    المرحلة 0{mod.moduleNumber || idx + 1}
                  </span>
                  <span className={styles.tabTitle}>{mod.title.split('(')[0].trim()}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Active Stage Card */}
        {currentModule && (
          <div
            key={`${activeCourseSlug}-${activeModuleIndex}`}
            className={`${styles.detailCard} noise-surface`}
          >
            <div className={styles.detailHeader}>
              <div className={styles.metaRow}>
                <Badge variant="info">المرحلة {currentModule.moduleNumber}</Badge>
                <Badge variant="neutral">
                  <Clock size={12} style={{ marginLeft: 4 }} />
                  {currentModule.duration}
                </Badge>
                {currentCourse && (
                  <Badge variant={isOpen ? 'success' : 'warning'}>
                    {isOpen ? 'متاح للتسجيل' : 'يبدأ قريباً'}
                  </Badge>
                )}
              </div>
              <h3 className={styles.detailTitle}>
                {(() => {
                  const { main, paren } = splitBidiTitle(currentModule.title);
                  return (
                    <>
                      <span>{main}</span>
                      {paren && (
                        <>
                          {' '}
                          <bdi dir="ltr">{paren}</bdi>
                        </>
                      )}
                    </>
                  );
                })()}
              </h3>
            </div>

            <div className={styles.detailGrid}>
              {/* Topics */}
              <div className={styles.topicsCol}>
                <h4 className={styles.colTitle}>
                  <Compass size={16} />
                  <span>أبرز المحاور:</span>
                </h4>
                <ul className={styles.topicsList}>
                  {currentModule.topics?.map((topic, i) => (
                    <li key={i} className={styles.topicItem}>
                      <span className={styles.checkDisc}>
                        <Check size={13} strokeWidth={2.6} />
                      </span>
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Project Card */}
              <div className={styles.projectCol}>
                <div className={styles.projectCard}>
                  <span className={styles.projectBadge}>
                    <FolderGit2 size={14} />
                    <span>مشروع المرحلة</span>
                  </span>
                  <h4 className={styles.projectTitle}>{currentModule.project}</h4>

                  {isOpen ? (
                    <PillCTA
                      variant="primary"
                      size="sm"
                      onClick={() => onOpenRegistration(currentCourse)}
                    >
                      سجل في المسار الآن
                    </PillCTA>
                  ) : (
                    <PillCTA
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const front = courses.find((c) => c.slug === 'frontend-development');
                        if (front) onOpenRegistration(front);
                      }}
                    >
                      سجل في Front-End المتاح
                    </PillCTA>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
