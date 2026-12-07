import { useState, useEffect, useCallback } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  Users,
  ClipboardCheck,
  Video,
  FileQuestion,
  ExternalLink,
  Code2,
  ArrowUpLeft,
} from 'lucide-react';
import { Card, Badge, Button, Skeleton, CourseVisualBanner } from '@/components/ui';
import StatCard from '@/features/admin/components/StatCard';
import SubmissionsDrawer from '@/features/admin/components/SubmissionsDrawer';
import { useToast } from '@/components/ui/Toast';
import { getTrackShortTitle } from '@/lib/helpers';
import {
  getInstructorDashboard,
  getInstructorTaskSubmissions,
  gradeInstructorSubmission,
} from '../api/instructor.api';
import styles from './InstructorOverviewPage.module.css';

/**
 * Instructor Portal Overview & Pending 1:1 Code Review Queue.
 */
export default function InstructorOverviewPage() {
  const { setSelectedCourseId } = useOutletContext() || {};
  const { addToast } = useToast();

  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Quick Code Review Drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState(null);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getInstructorDashboard();
      setData(res);
    } catch {
      addToast({ type: 'error', message: 'فشل تحميل لوحة المدرب' });
    } finally {
      setIsLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleOpenReview = (taskId) => {
    if (!taskId) return;
    setActiveTaskId(taskId);
    setDrawerOpen(true);
  };

  if (isLoading) {
    return (
      <div className={styles.loadingStack}>
        <div className={styles.statsGrid}>
          <Skeleton variant="card" height="120px" />
          <Skeleton variant="card" height="120px" />
          <Skeleton variant="card" height="120px" />
          <Skeleton variant="card" height="120px" />
        </div>
        <Skeleton variant="card" height="280px" />
      </div>
    );
  }

  const { kpis, courses = [], pendingQueue = [] } = data || {};

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>لوحة قيادة المدرب</h1>
          <p className={styles.pageSubtitle}>
            متابعة طلاب مساراتك، مراجعات الكود المنتظرة، والمحتوى التعليمي.
          </p>
        </div>

        <Link to="/instructor/tasks">
          <Button
            variant="primary"
            size="md"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          >
            <ClipboardCheck size={16} />
            <span>طابور مراجعة الكود ({kpis?.pendingReviews || 0})</span>
          </Button>
        </Link>
      </div>

      {/* KPIs */}
      <div className={styles.statsGrid}>
        <StatCard
          title="طلاب مساراتك"
          value={kpis?.totalStudents || 0}
          icon={<Users size={22} />}
          subtitle="متدربين نشطين"
          variant="primary"
        />
        <StatCard
          title="تسليمات بانتظار المراجعة"
          value={kpis?.pendingReviews || 0}
          icon={<ClipboardCheck size={22} />}
          subtitle="مراجعة 1:1 للكود"
          variant={kpis?.pendingReviews > 0 ? 'warning' : 'success'}
        />
        <StatCard
          title="المحاضرات المنشورة"
          value={`${kpis?.publishedLessons || 0} / ${kpis?.totalLessons || 0}`}
          icon={<Video size={22} />}
          subtitle="إجمالي الدروس المرفوعة"
          variant="brand"
        />
        <StatCard
          title="الاختبارات المفعلة"
          value={kpis?.activeAssessments || 0}
          icon={<FileQuestion size={22} />}
          subtitle="كويزات وامتحانات المسار"
          variant="accent"
        />
      </div>

      {/* Assigned Tracks Showcase */}
      <section className={styles.tracksSection}>
        <h2 className={styles.sectionTitle}>المسارات التدريبية المعينة لك</h2>
        {courses.length > 0 ? (
          <div className={styles.tracksGrid}>
            {courses.map((track) => (
              <Card key={track._id} variant="elevated" padding="none" className={styles.trackCard}>
                <CourseVisualBanner
                  slug={track.slug}
                  isOpen={track.isRegistrationOpen}
                  variant="card"
                />
                <div className={styles.trackBody}>
                  <h3 className={styles.trackName}>{getTrackShortTitle(track)}</h3>
                  <div className={styles.trackMiniStats}>
                    <span>{track.stats?.studentsCount || 0} طالب</span>
                    <span>•</span>
                    <span>{track.stats?.publishedLessons || 0} محاضرة</span>
                    <span>•</span>
                    <span>{track.stats?.pendingReviews || 0} مراجعة معلقة</span>
                  </div>
                  <div className={styles.trackLinks}>
                    <Link
                      to="/instructor/lessons"
                      onClick={() => setSelectedCourseId?.(track._id)}
                      className={styles.quickPill}
                    >
                      <span>المحاضرات</span>
                      <ArrowUpLeft size={13} />
                    </Link>
                    <Link
                      to="/instructor/tasks"
                      onClick={() => setSelectedCourseId?.(track._id)}
                      className={styles.quickPill}
                    >
                      <span>المهام</span>
                      <ArrowUpLeft size={13} />
                    </Link>
                    <Link
                      to="/instructor/students"
                      onClick={() => setSelectedCourseId?.(track._id)}
                      className={styles.quickPill}
                    >
                      <span>الطلاب</span>
                      <ArrowUpLeft size={13} />
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card variant="flat" padding="lg">
            <p className={styles.emptyText}>
              لم يتم ربط أي مسار تدريبي بحسابك حتى الآن. تواصل مع إدارة الأكاديمية لتعيين مسارك.
            </p>
          </Card>
        )}
      </section>

      {/* Pending Submissions Queue */}
      <Card variant="elevated" padding="lg" className={styles.queueCard}>
        <div className={styles.queueHeader}>
          <div>
            <h2 className={styles.sectionTitle}>طابور مراجعات الكود المنتظرة</h2>
            <p className={styles.queueSub}>أحدث تسليمات الطلاب التي تحتاج تقييم وملاحظات 1:1</p>
          </div>
          <Link to="/instructor/tasks" className={styles.viewAllLink}>
            إدارة كافة المهام ←
          </Link>
        </div>

        {pendingQueue.length > 0 ? (
          <div className={styles.queueList}>
            {pendingQueue.map((sub) => (
              <div key={sub._id} className={styles.queueRow}>
                <div className={styles.queueInfo}>
                  <div className={styles.queueTopMeta}>
                    <strong>{sub.studentId?.fullName || 'طالب'}</strong>
                    <Badge variant="neutral" size="sm">
                      <span dir="ltr">{sub.studentId?.studentCode || 'DN'}</span>
                    </Badge>
                    <Badge variant="info" size="sm">
                      {getTrackShortTitle(sub.courseId)}
                    </Badge>
                  </div>
                  <div className={styles.queueTaskMeta}>
                    <span>المهمة: {sub.taskId?.title || 'تطبيق عملي'}</span>
                    <a
                      href={sub.submissionUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.repoLink}
                      dir="ltr"
                    >
                      <ExternalLink size={12} />
                      <span>فتح الكود / الملف</span>
                    </a>
                  </div>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleOpenReview(sub.taskId?._id)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <Code2 size={14} />
                  <span>مراجعة وتقييم</span>
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <p className={styles.emptyText}>ممتاز! لا توجد تسليمات معلقة بانتظار المراجعة حالياً.</p>
        )}
      </Card>

      {/* Track-scoped Submissions Drawer */}
      <SubmissionsDrawer
        isOpen={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          loadDashboard();
        }}
        taskId={activeTaskId}
        fetchFn={getInstructorTaskSubmissions}
        gradeFn={gradeInstructorSubmission}
      />
    </div>
  );
}
