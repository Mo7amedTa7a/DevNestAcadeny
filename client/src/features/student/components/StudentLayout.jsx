import { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { BookOpen, ClipboardCheck, FileQuestion, Trophy } from 'lucide-react';
import DashboardShell from '@/components/layout/DashboardShell';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useToast } from '@/components/ui/Toast';
import { getStudentDashboard } from '../api/student.api';
import styles from './StudentLayout.module.css';

/**
 * Student Portal Shell Layout powered by DashboardShell.
 */
export default function StudentLayout() {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState(null);

  const fetchOverview = async () => {
    try {
      const data = await getStudentDashboard();
      setDashboardData(data);
    } catch (err) {
      console.error('Failed to load student overview', err);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const handleLogout = async () => {
    await logout();
    addToast({ type: 'info', message: 'تم تسجيل الخروج بنجاح' });
    navigate('/login');
  };

  const navItems = [
    { label: 'الرئيسية والمحاضرات', path: '/student', icon: <BookOpen size={18} />, exact: true },
    { label: 'المهام والواجبات', path: '/student/tasks', icon: <ClipboardCheck size={18} /> },
    { label: 'الاختبارات النظرية', path: '/student/exams', icon: <FileQuestion size={18} /> },
    { label: 'لوحة المتصدرين', path: '/student/leaderboard', icon: <Trophy size={18} /> },
  ];

  const progressPct = dashboardData?.metrics?.progressPercentage || 0;
  const cohortName = dashboardData?.enrollment?.cohortName || 'دفعة 2026';
  const continueLessonId = dashboardData?.continueLesson?._id;

  const progressWidget = (
    <div className={styles.progressWidget}>
      <div className={styles.progressHeader}>
        <span className={styles.progressLabel}>تقدمك في الدورة</span>
        <strong className={styles.progressValue}>{progressPct}%</strong>
      </div>
      <div className={styles.progressBarBg}>
        <div className={styles.progressBarFill} style={{ width: `${progressPct}%` }} />
      </div>
    </div>
  );

  const topbarStartContent = (
    <div className={styles.welcomeBox}>
      <span className={styles.greeting}>مرحباً بك يا {user?.fullName?.split(' ')[0]}</span>
      <span className={styles.courseTitle}>
        {dashboardData?.course?.title || 'معسكر DevNest Academy'}
      </span>
    </div>
  );

  const topbarEndContent = (
    <div className={styles.rankBadge}>
      <span className={styles.rankIcon}>
        <Trophy size={15} />
      </span>
      <span className={styles.rankText}>متدرب معتمد</span>
    </div>
  );

  return (
    <DashboardShell
      seoTitle="بوابة الطالب | DevNest Academy"
      roleLabel="Student"
      roleBadgeVariant="info"
      userName={user?.fullName || 'طالب'}
      userCode={user?.studentCode || 'DN-STUDENT'}
      userSubtitle={cohortName}
      navItems={navItems}
      sidebarWidget={progressWidget}
      topbarStartContent={topbarStartContent}
      topbarEndContent={topbarEndContent}
      onLogout={handleLogout}
    >
      <Outlet context={{ dashboardData, refreshDashboard: fetchOverview, continueLessonId }} />
    </DashboardShell>
  );
}
