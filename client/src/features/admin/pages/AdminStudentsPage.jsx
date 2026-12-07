import { useState, useEffect, useCallback } from 'react';
import {
  Copy,
  RotateCcw,
  Search,
  Eye,
  BookOpen,
  ClipboardCheck,
  FileQuestion,
  ExternalLink,
  KeyRound,
  ShieldAlert,
} from 'lucide-react';
import { Card, Badge, Button, Input, Modal, Skeleton } from '@/components/ui';
import {
  getStudents,
  getStudentDetails,
  updateStudentAdmin,
  resetStudentSession,
  toggleStudentActive,
  getAdminCourses,
} from '../api/admin.api';
import { useToast } from '@/components/ui/Toast';
import { getTrackShortTitle } from '@/lib/helpers';
import styles from './AdminStudentsPage.module.css';

/**
 * Enrolled Students & Full 360 Admin Management Page.
 * Includes track filtering, live performance metrics, and Student 360 control modal.
 */
export default function AdminStudentsPage() {
  const { addToast } = useToast();

  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [courseFilter, setCourseFilter] = useState('all');
  const [search, setSearch] = useState('');

  // Student 360 Modal
  const [dossierOpen, setDossierOpen] = useState(false);
  const [dossierLoading, setDossierLoading] = useState(false);
  const [dossier, setDossier] = useState(null);
  const [activeTab, setActiveTab] = useState('controls'); // controls | submissions | exams
  const [editForm, setEditForm] = useState({
    fullName: '',
    phone: '',
    newPassword: '',
    accessType: 'cohort',
    enrollmentStatus: 'active',
    canAccessTasks: true,
    canAccessExams: true,
    showInLeaderboard: true,
  });
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const fetchCoursesOnce = useCallback(async () => {
    try {
      const list = await getAdminCourses();
      setCourses(list || []);
    } catch {
      // ignore non-fatal filter list error
    }
  }, []);

  const fetchStudentsList = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getStudents({
        courseId: courseFilter !== 'all' ? courseFilter : undefined,
        search: search.trim() || undefined,
      });
      setStudents(data || []);
    } catch {
      addToast({ type: 'error', message: 'فشل تحميل قائمة الطلاب' });
    } finally {
      setIsLoading(false);
    }
  }, [courseFilter, search, addToast]);

  useEffect(() => {
    fetchCoursesOnce();
  }, [fetchCoursesOnce]);

  useEffect(() => {
    const timer = setTimeout(fetchStudentsList, 200);
    return () => clearTimeout(timer);
  }, [fetchStudentsList]);

  const openStudentDossier = async (studentId) => {
    setDossierOpen(true);
    setDossierLoading(true);
    setActiveTab('controls');
    try {
      const data = await getStudentDetails(studentId);
      setDossier(data);
      const primaryEnr = data.enrollments?.[0];
      setEditForm({
        fullName: data.student?.fullName || '',
        phone: data.student?.phone || '',
        newPassword: '',
        courseId: primaryEnr?.courseId?._id || '',
        accessType: primaryEnr?.accessType || 'cohort',
        enrollmentStatus: primaryEnr?.status || 'active',
        canAccessTasks: primaryEnr?.features?.canAccessTasks ?? true,
        canAccessExams: primaryEnr?.features?.canAccessExams ?? true,
        showInLeaderboard: primaryEnr?.features?.showInLeaderboard ?? true,
      });
    } catch {
      addToast({ type: 'error', message: 'فشل تحميل ملف الطالب الشامل' });
      setDossierOpen(false);
    } finally {
      setDossierLoading(false);
    }
  };

  const handleSaveDossierEdits = async (e) => {
    e.preventDefault();
    if (!dossier?.student?._id) return;
    setIsSavingEdit(true);
    try {
      const payload = {
        fullName: editForm.fullName.trim(),
        phone: editForm.phone.trim(),
        enrollment: {
          courseId: editForm.courseId || undefined,
          accessType: editForm.accessType,
          status: editForm.enrollmentStatus,
          features: {
            canAccessTasks: editForm.canAccessTasks,
            canAccessExams: editForm.canAccessExams,
            showInLeaderboard: editForm.showInLeaderboard,
          },
        },
      };
      if (editForm.newPassword.trim()) {
        payload.newPassword = editForm.newPassword.trim();
      }
      await updateStudentAdmin(dossier.student._id, payload);
      addToast({ type: 'success', message: 'تم حفظ تحديثات حساب وصلاحيات الطالب بنجاح' });
      await Promise.all([openStudentDossier(dossier.student._id), fetchStudentsList()]);
    } catch (err) {
      addToast({
        type: 'error',
        message: err.response?.data?.message || 'فشل تحديث بيانات الطالب',
      });
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleResetSession = async (studentId, studentName) => {
    try {
      await resetStudentSession(studentId);
      addToast({
        type: 'success',
        message: `تمت إعادة ضبط جلسة الطالب (${studentName}) بنجاح. يستطيع الدخول من جهازه الآن.`,
      });
      fetchStudentsList();
    } catch {
      addToast({ type: 'error', message: 'فشل إعادة ضبط الجلسة' });
    }
  };

  const handleToggleActive = async (studentId) => {
    try {
      const res = await toggleStudentActive(studentId);
      addToast({
        type: 'info',
        message: res.isActive ? 'تم تنشيط حساب الطالب' : 'تم تجميد حساب الطالب وإبطال جلسته',
      });
      fetchStudentsList();
    } catch {
      addToast({ type: 'error', message: 'فشل تغيير حالة الحساب' });
    }
  };

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    addToast({ type: 'info', message: `تم نسخ كود الطالب: ${code}` });
  };

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>إدارة الطلاب الشاملة (Student 360)</h1>
          <p className={styles.pageSubtitle}>
            متابعة كل طالب في كل مسار: الأكواد، التقدم، تسليمات المهام، نتائج الاختبارات، وصلاحيات الوصول.
          </p>
        </div>

        <Badge variant="info" size="md">
          إجمالي الطلاب: {students.length}
        </Badge>
      </div>

      {/* Filters Row */}
      <div className={styles.filterToolbar}>
        <div className={styles.searchWrap}>
          <Search size={16} className={styles.searchIcon} />
          <input
            id="studentSearchInput"
            name="studentSearch"
            type="text"
            className={styles.searchInput}
            placeholder="بحث بالاسم، البريد الإلكتروني، أو كود الطالب (DN-...)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          id="studentTrackFilter"
          name="studentTrackFilter"
          aria-label="تصفية حسب المسار"
          className={styles.trackFilterSelect}
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
        >
          <option value="all">جميع المسارات التدريبية</option>
          {courses.map((c) => (
            <option key={c._id} value={c._id}>
              {getTrackShortTitle(c)}
            </option>
          ))}
        </select>
      </div>

      <Card variant="elevated" padding="none" className={styles.tableCard}>
        {isLoading ? (
          <div className={styles.loadingPadding}>
            <Skeleton variant="card" height="240px" />
          </div>
        ) : students.length > 0 ? (
          <>
            {/* Desktop Table View */}
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>كود الطالب</th>
                    <th>الطالب والتواصل</th>
                    <th>المسار والدفعة</th>
                    <th>نوع الاشتراك</th>
                    <th>ملخص الأداء</th>
                    <th>الجلسة والحالة</th>
                    <th>التحكم الشامل</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s._id} className={!s.isActive ? styles['tr--suspended'] : ''}>
                      <td>
                        <div className={styles.codeCell}>
                          <strong className={styles.studentCode} dir="ltr">
                            {s.studentCode || 'غير محدد'}
                          </strong>
                          {s.studentCode && (
                            <button
                              type="button"
                              className={styles.copyBtn}
                              onClick={() => handleCopyCode(s.studentCode)}
                              title="نسخ كود الطالب"
                            >
                              <Copy size={14} />
                            </button>
                          )}
                        </div>
                      </td>

                      <td>
                        <div className={styles.contactCell}>
                          <strong className={styles.studentName}>{s.fullName}</strong>
                          <span dir="ltr" className={styles.subText}>{s.email}</span>
                          {s.phone && <span className={styles.phone} dir="ltr">{s.phone}</span>}
                        </div>
                      </td>

                      <td>
                        <div className={styles.contactCell}>
                          <strong>
                            {s.enrollment?.courseId ? getTrackShortTitle(s.enrollment.courseId) : 'غير مسجل'}
                          </strong>
                          <span className={styles.subText}>
                            {s.enrollment?.cohortName || 'الدفعة الأولى'}
                          </span>
                        </div>
                      </td>

                      <td>
                        <Badge variant={s.enrollment?.accessType === 'cohort' ? 'info' : 'neutral'} size="sm">
                          {s.enrollment?.accessType === 'cohort' ? 'دفعة تفاعلية' : 'مسجل فقط'}
                        </Badge>
                      </td>

                      <td>
                        <div className={styles.metricsPills}>
                          <span className={styles.miniMetric} title="المحاضرات المكتملة">
                            <BookOpen size={12} />
                            <span>{s.metrics?.completedLessons || 0}</span>
                          </span>
                          <span className={styles.miniMetric} title="المهام المسلمة">
                            <ClipboardCheck size={12} />
                            <span>{s.metrics?.submissionsCount || 0}</span>
                          </span>
                          <span className={styles.miniMetric} title="الاختبارات">
                            <FileQuestion size={12} />
                            <span>{s.metrics?.examsCount || 0}</span>
                          </span>
                        </div>
                      </td>

                      <td>
                        <div className={styles.statusStack}>
                          <Badge variant={s.isActive ? 'success' : 'danger'} size="sm">
                            {s.isActive ? 'مفعل' : 'مجمد'}
                          </Badge>
                          {s.hasActiveSession ? (
                            <div className={styles.sessionActive}>
                              <span className={styles.onlineDot} />
                              <span>متصل</span>
                            </div>
                          ) : (
                            <span className={styles.sessionIdle}>غير متصل</span>
                          )}
                        </div>
                      </td>

                      <td>
                        <div className={styles.actionBtns}>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => openStudentDossier(s._id)}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                          >
                            <Eye size={13} />
                            <span>ملف 360°</span>
                          </Button>
                          {s.hasActiveSession && (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => handleResetSession(s._id, s.fullName)}
                              title="فك تعليق الجلسة"
                            >
                              <RotateCcw size={13} />
                            </Button>
                          )}
                          <Button
                            variant={s.isActive ? 'ghost' : 'secondary'}
                            size="sm"
                            onClick={() => handleToggleActive(s._id)}
                          >
                            {s.isActive ? 'تجميد' : 'تنشيط'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Cards View (< 768px) */}
            <div className={styles.mobileCardsList}>
              {students.map((s) => (
                <div
                  key={s._id}
                  className={`${styles.studentMobileCard} ${!s.isActive ? styles['studentMobileCard--suspended'] : ''}`}
                >
                  <div className={styles.cardHeader}>
                    <div className={styles.cardHeaderInfo}>
                      <strong className={styles.cardFullName}>{s.fullName}</strong>
                      <span className={styles.cardCohortTag}>
                        {s.enrollment?.courseId ? getTrackShortTitle(s.enrollment.courseId) : 'الدفعة 2026'}
                      </span>
                    </div>
                    <div className={styles.cardBadges}>
                      <Badge variant={s.isActive ? 'success' : 'danger'} size="sm">
                        {s.isActive ? 'مفعل' : 'مجمد'}
                      </Badge>
                    </div>
                  </div>

                  <div className={styles.cardCodeRow}>
                    <div className={styles.cardCodeBox}>
                      <span className={styles.cardCodeLabel}>الكود:</span>
                      <strong className={styles.studentCode} dir="ltr">
                        {s.studentCode || 'غير محدد'}
                      </strong>
                      {s.studentCode && (
                        <button
                          type="button"
                          className={styles.copyBtn}
                          onClick={() => handleCopyCode(s.studentCode)}
                        >
                          <Copy size={14} />
                        </button>
                      )}
                    </div>
                    <div className={styles.metricsPills}>
                      <span className={styles.miniMetric}>{s.metrics?.completedLessons || 0} درس</span>
                      <span className={styles.miniMetric}>{s.metrics?.submissionsCount || 0} مهمة</span>
                    </div>
                  </div>

                  <div className={styles.cardActionsRow}>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => openStudentDossier(s._id)}
                      className={styles.cardActionBtn}
                    >
                      <Eye size={14} />
                      <span>الملف الشامل</span>
                    </Button>
                    <Button
                      variant={s.isActive ? 'ghost' : 'secondary'}
                      size="sm"
                      onClick={() => handleToggleActive(s._id)}
                      className={styles.cardActionBtn}
                    >
                      {s.isActive ? 'تجميد' : 'تنشيط'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className={styles.emptyView}>
            <p>لا يوجد طلاب مطابقون للبحث الحالي.</p>
          </div>
        )}
      </Card>

      {/* Student 360 Dossier Modal */}
      <Modal
        isOpen={dossierOpen}
        onClose={() => setDossierOpen(false)}
        title={dossier?.student ? `ملف الطالب الشامل: ${dossier.student.fullName}` : 'جاري التحميل...'}
        size="lg"
      >
        {dossierLoading ? (
          <Skeleton variant="card" height="320px" />
        ) : dossier ? (
          <div className={styles.dossierWrap}>
            {/* Top Summary Banner */}
            <div className={styles.dossierHeaderCard}>
              <div>
                <div className={styles.dossierCodeLine}>
                  <strong dir="ltr">{dossier.student.studentCode}</strong>
                  <Badge variant={dossier.student.isActive ? 'success' : 'danger'} size="sm">
                    {dossier.student.isActive ? 'حساب نشط' : 'مجمد'}
                  </Badge>
                </div>
                <span className={styles.subText} dir="ltr">
                  {dossier.student.email} • {dossier.student.phone || 'بدون هاتف'}
                </span>
              </div>

              {(dossier.enrollments || []).map((enr) => (
                <div key={enr._id} className={styles.dossierProgressChip}>
                  <span>{getTrackShortTitle(enr.courseId)}</span>
                  <strong dir="ltr">
                    {enr.completedLessons}/{enr.totalLessons} ({enr.progressPct}%)
                  </strong>
                </div>
              ))}
            </div>

            {/* Tabs */}
            <div className={styles.dossierTabs}>
              <button
                type="button"
                className={`${styles.tabBtn} ${activeTab === 'controls' ? styles['tabBtn--active'] : ''}`}
                onClick={() => setActiveTab('controls')}
              >
                الإعدادات والصلاحيات
              </button>
              <button
                type="button"
                className={`${styles.tabBtn} ${activeTab === 'submissions' ? styles['tabBtn--active'] : ''}`}
                onClick={() => setActiveTab('submissions')}
              >
                المهام ({dossier.submissions?.length || 0})
              </button>
              <button
                type="button"
                className={`${styles.tabBtn} ${activeTab === 'exams' ? styles['tabBtn--active'] : ''}`}
                onClick={() => setActiveTab('exams')}
              >
                الاختبارات ({dossier.attempts?.length || 0})
              </button>
            </div>

            {/* Tab 1: Account & Enrollment Controls */}
            {activeTab === 'controls' && (
              <form onSubmit={handleSaveDossierEdits} className={styles.dossierForm}>
                <div className={styles.formGrid2}>
                  <Input
                    label="الاسم الكامل"
                    value={editForm.fullName}
                    onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                  />
                  <Input
                    label="رقم الهاتف / الواتساب"
                    dir="ltr"
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  />
                </div>

                <div className={styles.formGrid2}>
                  <div className={styles.selectField}>
                    <label>نوع الاشتراك (Tier)</label>
                    <select
                      value={editForm.accessType}
                      onChange={(e) => {
                        const isCohort = e.target.value === 'cohort';
                        setEditForm({
                          ...editForm,
                          accessType: e.target.value,
                          canAccessTasks: isCohort,
                          canAccessExams: isCohort,
                          showInLeaderboard: isCohort,
                        });
                      }}
                    >
                      <option value="cohort">دفعة تفاعلية (كل الصلاحيات)</option>
                      <option value="recorded_only">محاضرات مسجلة فقط</option>
                    </select>
                  </div>
                  <Input
                    label="كلمة مرور جديدة (اختياري)"
                    placeholder="اتركه فارغاً للإبقاء على الحالية"
                    dir="ltr"
                    value={editForm.newPassword}
                    onChange={(e) => setEditForm({ ...editForm, newPassword: e.target.value })}
                  />
                </div>

                <div className={styles.flagsGrid}>
                  <label className={styles.flagCheck}>
                    <input
                      type="checkbox"
                      checked={editForm.canAccessTasks}
                      onChange={(e) => setEditForm({ ...editForm, canAccessTasks: e.target.checked })}
                    />
                    <span>إتاحة المهام ومراجعة الكود</span>
                  </label>
                  <label className={styles.flagCheck}>
                    <input
                      type="checkbox"
                      checked={editForm.canAccessExams}
                      onChange={(e) => setEditForm({ ...editForm, canAccessExams: e.target.checked })}
                    />
                    <span>إتاحة الاختبارات النظرية</span>
                  </label>
                  <label className={styles.flagCheck}>
                    <input
                      type="checkbox"
                      checked={editForm.showInLeaderboard}
                      onChange={(e) => setEditForm({ ...editForm, showInLeaderboard: e.target.checked })}
                    />
                    <span>الظهور في لوحة المتصدرين</span>
                  </label>
                </div>

                <div className={styles.modalActionsFooter}>
                  <Button type="button" variant="ghost" onClick={() => setDossierOpen(false)}>
                    إغلاق
                  </Button>
                  <Button type="submit" variant="primary" loading={isSavingEdit}>
                    <KeyRound size={14} />
                    <span>حفظ بيانات وصلاحيات الطالب</span>
                  </Button>
                </div>
              </form>
            )}

            {/* Tab 2: Task Submissions */}
            {activeTab === 'submissions' && (
              <div className={styles.historyList}>
                {dossier.submissions?.length > 0 ? (
                  dossier.submissions.map((sub) => (
                    <div key={sub._id} className={styles.historyItem}>
                      <div className={styles.historyTop}>
                        <strong>{sub.taskId?.title || 'مهمة عملية'}</strong>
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
                            ? `تم التقييم (${sub.score}/${sub.taskId?.maxScore || 100})`
                            : sub.status === 'needs_revision'
                            ? 'يحتاج تعديل'
                            : 'بانتظار المراجعة'}
                        </Badge>
                      </div>
                      <div className={styles.historyMeta}>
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
                        {sub.reviewedBy && (
                          <span className={styles.subText}>
                            راجعها: {sub.reviewedBy.fullName}
                          </span>
                        )}
                      </div>
                      {sub.feedback && <p className={styles.feedbackText}>{sub.feedback}</p>}
                    </div>
                  ))
                ) : (
                  <p className={styles.emptyHistory}>لم يقم الطالب بتسليم أي مهام حتى الآن.</p>
                )}
              </div>
            )}

            {/* Tab 3: Exam Attempts */}
            {activeTab === 'exams' && (
              <div className={styles.historyList}>
                {dossier.attempts?.length > 0 ? (
                  dossier.attempts.map((att) => (
                    <div key={att._id} className={styles.historyItem}>
                      <div className={styles.historyTop}>
                        <strong>{att.assessmentId?.title || 'اختبار'}</strong>
                        <Badge variant={att.isPassed ? 'success' : 'danger'} size="sm">
                          {att.percentage}% ({att.score}/{att.totalPoints})
                        </Badge>
                      </div>
                      <div className={styles.historyMeta}>
                        <span>النتيجة: {att.isPassed ? 'ناجح' : 'لم يجتز'}</span>
                        {att.violations?.length > 0 && (
                          <span className={styles.cheatWarn}>
                            <ShieldAlert size={13} />
                            <span>تنبيهات غش مرصودة: {att.violations.length}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className={styles.emptyHistory}>لم يخض الطالب أي اختبارات حتى الآن.</p>
                )}
              </div>
            )}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
