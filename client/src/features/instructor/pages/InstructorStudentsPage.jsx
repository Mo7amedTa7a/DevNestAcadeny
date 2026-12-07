import { useState, useEffect, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Search,
  Eye,
  BookOpen,
  ClipboardCheck,
  FileQuestion,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import { Card, Badge, Button, Modal, Skeleton } from '@/components/ui';
import { useToast } from '@/components/ui/Toast';
import { getTrackShortTitle } from '@/lib/helpers';
import {
  getInstructorStudents,
  getStudentTrackProgress,
} from '../api/instructor.api';
import styles from './InstructorStudentsPage.module.css';

/**
 * Instructor Track-Scoped Students Progress Directory.
 */
export default function InstructorStudentsPage() {
  const { course } = useOutletContext() || {};
  const { addToast } = useToast();

  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Progress Modal
  const [progressModalOpen, setProgressModalOpen] = useState(false);
  const [progressLoading, setProgressLoading] = useState(false);
  const [progressDetail, setProgressDetail] = useState(null);

  const loadStudents = useCallback(async () => {
    setIsLoading(true);
    try {
      const list = await getInstructorStudents({
        courseId: course?._id || undefined,
        search: search.trim() || undefined,
      });
      setStudents(list || []);
    } catch {
      addToast({ type: 'error', message: 'فشل تحميل قائمة طلاب المسار' });
    } finally {
      setIsLoading(false);
    }
  }, [course?._id, search, addToast]);

  useEffect(() => {
    const timer = setTimeout(loadStudents, 200);
    return () => clearTimeout(timer);
  }, [loadStudents]);

  const openProgress = async (studentId, targetCourseId) => {
    setProgressModalOpen(true);
    setProgressLoading(true);
    try {
      const detail = await getStudentTrackProgress(studentId, targetCourseId);
      setProgressDetail(detail);
    } catch {
      addToast({ type: 'error', message: 'فشل تحميل تفاصيل تقدم الطالب' });
      setProgressModalOpen(false);
    } finally {
      setProgressLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>متابعة طلاب المسار</h1>
          <p className={styles.pageSubtitle}>
            {course
              ? `الطلاب المسجلون في مسار: ${getTrackShortTitle(course)}`
              : 'مراقبة التقدم، درجات المهام، والاختبارات لطلاب مساراتك.'}
          </p>
        </div>

        <Badge variant="info" size="md">
          إجمالي المتدربين: {students.length}
        </Badge>
      </div>

      {/* Search */}
      <div className={styles.searchWrap}>
        <Search size={16} className={styles.searchIcon} />
        <input
          id="instructorStudentSearch"
          name="instructorStudentSearch"
          type="text"
          className={styles.searchInput}
          placeholder="ابحث باسم الطالب، البريد الإلكتروني، أو كود الطالب (DN-...)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Card variant="elevated" padding="none" className={styles.tableCard}>
        {isLoading ? (
          <div className={styles.loadingPad}>
            <Skeleton variant="card" height="220px" />
          </div>
        ) : students.length > 0 ? (
          <>
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>كود الطالب</th>
                    <th>الطالب</th>
                    <th>نوع الاشتراك</th>
                    <th>التقدم في المحاضرات</th>
                    <th>المهام والتقييم</th>
                    <th>الاختبارات</th>
                    <th>تفاصيل التقدم</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((row) => (
                    <tr key={row.enrollmentId}>
                      <td>
                        <strong className={styles.codeMono} dir="ltr">
                          {row.student?.studentCode || 'DN'}
                        </strong>
                      </td>
                      <td>
                        <div className={styles.studentCell}>
                          <strong>{row.student?.fullName}</strong>
                          <span className={styles.subText} dir="ltr">
                            {row.student?.email}
                          </span>
                        </div>
                      </td>
                      <td>
                        <Badge variant={row.accessType === 'cohort' ? 'info' : 'neutral'} size="sm">
                          {row.accessType === 'cohort' ? 'دفعة تفاعلية' : 'مسجل فقط'}
                        </Badge>
                      </td>
                      <td>
                        <div className={styles.progressCell}>
                          <div className={styles.progressBarBg}>
                            <div
                              className={styles.progressBarFill}
                              style={{ width: `${row.metrics?.progressPct || 0}%` }}
                            />
                          </div>
                          <span className={styles.progressText} dir="ltr">
                            {row.metrics?.completedLessons || 0}/{row.metrics?.totalLessons || 0} (
                            {row.metrics?.progressPct || 0}%)
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className={styles.metricGroup}>
                          <span>{row.metrics?.submissionsCount || 0} تسليم</span>
                          {row.metrics?.avgTaskScore !== null && (
                            <Badge variant="success" size="sm">
                              متوسط {row.metrics.avgTaskScore}%
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className={styles.metricGroup}>
                          <span>{row.metrics?.examsCount || 0} محاولة</span>
                          {row.metrics?.avgExamPct !== null && (
                            <Badge variant="info" size="sm">
                              متوسط {row.metrics.avgExamPct}%
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => openProgress(row.student._id, row.course._id)}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                        >
                          <Eye size={13} />
                          <span>ملف التقدم</span>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className={styles.mobileCards}>
              {students.map((row) => (
                <div key={row.enrollmentId} className={styles.mobileCard}>
                  <div className={styles.mobileTop}>
                    <div>
                      <strong>{row.student?.fullName}</strong>
                      <div className={styles.codeMono} dir="ltr">
                        {row.student?.studentCode}
                      </div>
                    </div>
                    <Badge variant={row.accessType === 'cohort' ? 'info' : 'neutral'} size="sm">
                      {row.metrics?.progressPct || 0}% إنجاز
                    </Badge>
                  </div>
                  <div className={styles.mobileMetrics}>
                    <span>
                      <BookOpen size={12} /> {row.metrics?.completedLessons}/
                      {row.metrics?.totalLessons} محاضرة
                    </span>
                    <span>
                      <ClipboardCheck size={12} /> {row.metrics?.submissionsCount} مهمة
                    </span>
                    <span>
                      <FileQuestion size={12} /> {row.metrics?.examsCount} اختبار
                    </span>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => openProgress(row.student._id, row.course._id)}
                  >
                    عرض سجل الطالب في المسار
                  </Button>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className={styles.emptyBox}>
            <p>لا يوجد طلاب مسجلون في هذا المسار حتى الآن.</p>
          </div>
        )}
      </Card>

      {/* Progress Detail Modal */}
      <Modal
        isOpen={progressModalOpen}
        onClose={() => setProgressModalOpen(false)}
        title={
          progressDetail?.student
            ? `تقدم المتدرب: ${progressDetail.student.fullName}`
            : 'جاري تحميل التقدم...'
        }
        size="lg"
      >
        {progressLoading ? (
          <Skeleton variant="card" height="280px" />
        ) : progressDetail ? (
          <div className={styles.detailStack}>
            <div className={styles.detailSummary}>
              <div>
                <strong dir="ltr">{progressDetail.student.studentCode}</strong>
                <div className={styles.subText} dir="ltr">
                  {progressDetail.student.email}
                </div>
              </div>
              <Badge variant="info" size="md">
                نسبة الإنجاز: {progressDetail.progress?.progressPct || 0}% (
                {progressDetail.progress?.completedLessons}/{progressDetail.progress?.totalLessons})
              </Badge>
            </div>

            <div className={styles.detailSection}>
              <h4>تسليمات المهام العملية ({progressDetail.submissions?.length || 0})</h4>
              {progressDetail.submissions?.length > 0 ? (
                <div className={styles.detailList}>
                  {progressDetail.submissions.map((sub) => (
                    <div key={sub._id} className={styles.detailRow}>
                      <div>
                        <strong>{sub.taskId?.title || 'مهمة'}</strong>
                        <a
                          href={sub.submissionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.extLink}
                          dir="ltr"
                        >
                          <ExternalLink size={12} />
                          <span>{sub.submissionUrl}</span>
                        </a>
                      </div>
                      <Badge
                        variant={
                          sub.status === 'reviewed'
                            ? 'success'
                            : sub.status === 'needs_revision'
                            ? 'warning'
                            : 'info'
                        }
                        size="sm"
                      >
                        {sub.status === 'reviewed'
                          ? `${sub.score}/${sub.taskId?.maxScore || 100}`
                          : sub.status === 'needs_revision'
                          ? 'تعديل مطلوب'
                          : 'قيد المراجعة'}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className={styles.emptySmall}>لم يسلم الطالب أي مهام بعد.</p>
              )}
            </div>

            <div className={styles.detailSection}>
              <h4>نتائج الاختبارات النظرية ({progressDetail.attempts?.length || 0})</h4>
              {progressDetail.attempts?.length > 0 ? (
                <div className={styles.detailList}>
                  {progressDetail.attempts.map((att) => (
                    <div key={att._id} className={styles.detailRow}>
                      <div>
                        <strong>{att.assessmentId?.title || 'اختبار'}</strong>
                        {att.violations?.length > 0 && (
                          <span className={styles.cheatWarn}>
                            <ShieldAlert size={12} /> {att.violations.length} مخالفة تركيز
                          </span>
                        )}
                      </div>
                      <Badge variant={att.isPassed ? 'success' : 'danger'} size="sm">
                        {att.percentage}% ({att.score}/{att.totalPoints})
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className={styles.emptySmall}>لم يؤدِّ الطالب أي اختبارات بعد.</p>
              )}
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
