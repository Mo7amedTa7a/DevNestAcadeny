import { useState, useEffect, useCallback } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Megaphone,
  Users,
  Video,
  ClipboardCheck,
  FileQuestion,
  GraduationCap,
  UserCheck,
  Gift,
} from 'lucide-react';
import DashboardShell from '@/components/layout/DashboardShell';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useToast } from '@/components/ui/Toast';
import { getTrackShortTitle } from '@/lib/helpers';
import { getAdminCourses, toggleCourseRegistration } from '../api/admin.api';
import styles from './AdminLayout.module.css';

/**
 * Admin Command Center Shell Layout.
 * Supports switching the active track globally across Lessons/Tasks/Exams,
 * managing instructors per track, and toggling live course registration.
 */
export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [isTogglingReg, setIsTogglingReg] = useState(false);

  const loadCourses = useCallback(async () => {
    try {
      const list = await getAdminCourses();
      setCourses(list || []);
      if (list?.length > 0) {
        setSelectedCourseId((prev) => {
          if (prev && list.some((c) => c._id === prev)) return prev;
          const openCourse = list.find((c) => c.slug === 'frontend-development') || list[0];
          return openCourse._id;
        });
      }
    } catch (err) {
      console.error('Failed to load courses for admin layout', err);
    }
  }, []);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const course = courses.find((c) => c._id === selectedCourseId) || courses[0] || null;

  const handleToggleRegistration = async () => {
    if (!course?._id || isTogglingReg) return;
    setIsTogglingReg(true);
    try {
      const updated = await toggleCourseRegistration(course._id);
      setCourses((prev) =>
        prev.map((c) =>
          c._id === course._id
            ? { ...c, isRegistrationOpen: updated.course.isRegistrationOpen }
            : c
        )
      );
      addToast({
        type: 'success',
        message: updated.course.isRegistrationOpen
          ? 'تم فتح باب التسجيل لهذا المسار بنجاح'
          : 'تم إغلاق باب التسجيل لهذا المسار',
      });
    } catch {
      addToast({ type: 'error', message: 'فشل تغيير حالة التسجيل' });
    } finally {
      setIsTogglingReg(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    addToast({ type: 'info', message: 'تم تسجيل الخروج بنجاح' });
    navigate('/login');
  };

  const navItems = [
    { label: 'نظرة عامة', path: '/admin', icon: <BarChart3 size={18} />, exact: true },
    { label: 'المدربون والمسارات', path: '/admin/instructors', icon: <UserCheck size={18} /> },
    { label: 'المسارات والإعلانات', path: '/admin/courses', icon: <Megaphone size={18} /> },
    { label: 'المتقدمين والمدفوعات', path: '/admin/applicants', icon: <Users size={18} /> },
    { label: 'التسويق وأكواد الدعوة', path: '/admin/referrals', icon: <Gift size={18} /> },
    { label: 'إدارة المحاضرات', path: '/admin/lessons', icon: <Video size={18} /> },
    { label: 'المهام ومراجعة الكود', path: '/admin/tasks', icon: <ClipboardCheck size={18} /> },
    { label: 'الاختبارات والكويزات', path: '/admin/exams', icon: <FileQuestion size={18} /> },
    { label: 'إدارة الطلاب الشاملة', path: '/admin/students', icon: <GraduationCap size={18} /> },
  ];

  const topbarStartContent = (
    <div className={styles.startGroup}>
      <span className={styles.academyTag}>DevNest Control Center</span>
      {courses.length > 0 && (
        <div className={styles.trackSelectorWrap}>
          <select
            id="adminActiveTrackSelect"
            name="adminActiveTrack"
            aria-label="المسار النشط"
            className={styles.courseSelect}
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
          >
            {courses.map((c) => (
              <option key={c._id} value={c._id}>
                {getTrackShortTitle(c)}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );

  const topbarEndContent = course ? (
    <div className={styles.regControl}>
      <span className={styles.regLabel}>التسجيل:</span>
      <button
        type="button"
        className={`${styles.regToggleBtn} ${
          course.isRegistrationOpen ? styles['regToggleBtn--open'] : styles['regToggleBtn--closed']
        }`}
        onClick={handleToggleRegistration}
        disabled={isTogglingReg}
        title="انقر لتبديل حالة فتح/غلق التسجيل في المسار المحدد"
      >
        <span className={styles.toggleDot} />
        <span>{course.isRegistrationOpen ? 'مفتوح' : 'مغلق'}</span>
      </button>
    </div>
  ) : null;

  return (
    <DashboardShell
      seoTitle="DevNest Academy - لوحة تحكم الإدارة"
      roleLabel="Admin"
      roleBadgeVariant="warning"
      userName={user?.fullName || 'Admin'}
      userSubtitle="الإدارة الكاملة للأكاديمية"
      navItems={navItems}
      topbarStartContent={topbarStartContent}
      topbarEndContent={topbarEndContent}
      onLogout={handleLogout}
    >
      <Outlet
        context={{
          course,
          courses,
          selectedCourseId,
          setSelectedCourseId,
          refreshCourses: loadCourses,
        }}
      />
    </DashboardShell>
  );
}
