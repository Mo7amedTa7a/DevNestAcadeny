import { useState, useEffect, useCallback } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  GraduationCap,
  Video,
  ClipboardCheck,
  FileQuestion,
  Layers,
} from 'lucide-react';
import DashboardShell from '@/components/layout/DashboardShell';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useToast } from '@/components/ui/Toast';
import { getTrackShortTitle } from '@/lib/helpers';
import { getInstructorCourses } from '../api/instructor.api';
import styles from './InstructorLayout.module.css';

/**
 * Instructor Portal Shell Layout powered by DashboardShell.
 * Automatically scopes all nested pages to the instructor's assigned track(s).
 */
export default function InstructorLayout() {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');

  const loadCourses = useCallback(async () => {
    try {
      const list = await getInstructorCourses();
      setCourses(list || []);
      if (list?.length > 0) {
        setSelectedCourseId((prev) => {
          if (prev && list.some((c) => c._id === prev)) return prev;
          return list[0]._id;
        });
      }
    } catch (err) {
      console.error('Failed to load instructor assigned courses', err);
    }
  }, []);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const course = courses.find((c) => c._id === selectedCourseId) || courses[0] || null;

  const handleLogout = async () => {
    await logout();
    addToast({ type: 'info', message: 'تم تسجيل الخروج بنجاح' });
    navigate('/login');
  };

  const navItems = [
    { label: 'نظرة عامة وطابور المراجعة', path: '/instructor', icon: <BarChart3 size={18} />, exact: true },
    { label: 'متابعة طلاب المسار', path: '/instructor/students', icon: <GraduationCap size={18} /> },
    { label: 'إدارة المحاضرات', path: '/instructor/lessons', icon: <Video size={18} /> },
    { label: 'المهام ومراجعة الكود', path: '/instructor/tasks', icon: <ClipboardCheck size={18} /> },
    { label: 'الاختبارات والنتائج', path: '/instructor/exams', icon: <FileQuestion size={18} /> },
  ];

  const topbarStartContent = (
    <div className={styles.startGroup}>
      <span className={styles.portalTag}>بوابة المدربين</span>
      {courses.length > 1 ? (
        <select
          id="instructorActiveTrackSelect"
          name="instructorActiveTrack"
          aria-label="المسار التدريبي"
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
      ) : course ? (
        <span className={styles.singleCoursePill}>
          <Layers size={13} />
          <span>{getTrackShortTitle(course)}</span>
        </span>
      ) : null}
    </div>
  );

  const sidebarTrackWidget =
    courses.length > 0 ? (
      <div className={styles.sidebarTracksWidget}>
        <span className={styles.widgetTitle}>المسارات المسؤول عنها ({courses.length})</span>
        <div className={styles.widgetBadges}>
          {courses.map((c) => (
            <button
              key={c._id}
              type="button"
              onClick={() => setSelectedCourseId(c._id)}
              className={`${styles.widgetTrackBtn} ${
                c._id === course?._id ? styles['widgetTrackBtn--active'] : ''
              }`}
            >
              {getTrackShortTitle(c)}
            </button>
          ))}
        </div>
      </div>
    ) : null;

  return (
    <DashboardShell
      seoTitle="بوابة المدرب | DevNest Academy"
      roleLabel="Instructor"
      roleBadgeVariant="info"
      userName={user?.fullName || 'مدرب'}
      userCode={user?.instructorCode || 'DN-INS'}
      userSubtitle={user?.specialty || 'مدرب مسار تدريبي'}
      navItems={navItems}
      sidebarWidget={sidebarTrackWidget}
      topbarStartContent={topbarStartContent}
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
