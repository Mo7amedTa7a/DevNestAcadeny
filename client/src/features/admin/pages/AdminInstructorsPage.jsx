import { useState, useEffect, useCallback } from 'react';
import {
  UserPlus,
  Copy,
  RotateCcw,
  KeyRound,
  Pencil,
  Trash2,
  Users,
  ClipboardCheck,
  Video,
  CheckCircle2,
  Search,
} from 'lucide-react';
import { Card, Badge, Button, Input, Modal, Skeleton } from '@/components/ui';
import { useToast } from '@/components/ui/Toast';
import { getTrackShortTitle } from '@/lib/helpers';
import {
  getInstructors,
  createInstructor,
  updateInstructor,
  resetInstructorPassword,
  resetInstructorSession,
  toggleInstructorActive,
  deleteInstructor,
  getAdminCourses,
} from '../api/admin.api';
import styles from './AdminInstructorsPage.module.css';

const EMPTY_FORM = {
  fullName: '',
  email: '',
  phone: '',
  specialty: '',
  bio: '',
  password: '',
  assignedCourses: [],
};

/**
 * Admin Instructors Command Center.
 * Create track-scoped instructor accounts, assign tracks, reset passwords/sessions, and track workload.
 */
export default function AdminInstructorsPage() {
  const { addToast } = useToast();

  const [instructors, setInstructors] = useState([]);
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Create/Edit Modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingInstructor, setEditingInstructor] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  // Credentials Preview Modal (shown after Create or Reset Password)
  const [credentialsModal, setCredentialsModal] = useState(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [insList, courseList] = await Promise.all([getInstructors(), getAdminCourses()]);
      setInstructors(insList || []);
      setCourses(courseList || []);
    } catch {
      addToast({ type: 'error', message: 'فشل تحميل قائمة المدربين والمسارات' });
    } finally {
      setIsLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateModal = () => {
    setEditingInstructor(null);
    setFormData(EMPTY_FORM);
    setFormErrors({});
    setIsFormOpen(true);
  };

  const openEditModal = (ins) => {
    setEditingInstructor(ins);
    setFormData({
      fullName: ins.fullName || '',
      email: ins.email || '',
      phone: ins.phone || '',
      specialty: ins.specialty || '',
      bio: ins.bio || '',
      password: '',
      assignedCourses: (ins.assignedCourses || []).map((c) => c._id),
    });
    setFormErrors({});
    setIsFormOpen(true);
  };

  const toggleCourseInForm = (courseId) => {
    setFormData((prev) => {
      const exists = prev.assignedCourses.includes(courseId);
      const next = exists
        ? prev.assignedCourses.filter((id) => id !== courseId)
        : [...prev.assignedCourses, courseId];
      return { ...prev, assignedCourses: next };
    });
    if (formErrors.assignedCourses) {
      setFormErrors((prev) => ({ ...prev, assignedCourses: null }));
    }
  };

  const validateForm = () => {
    const errs = {};
    if (!formData.fullName.trim()) errs.fullName = 'الاسم الكامل مطلوب';
    if (!formData.email.trim()) errs.email = 'البريد الإلكتروني مطلوب';
    if (!editingInstructor && formData.password && formData.password.length < 6) {
      errs.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
    }
    if (formData.assignedCourses.length === 0) {
      errs.assignedCourses = 'اختر مساراً تدريبياً واحداً على الأقل للمدرب';
    }
    return errs;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const errs = validateForm();
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    setIsSaving(true);
    try {
      if (editingInstructor) {
        const updated = await updateInstructor(editingInstructor._id, {
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          specialty: formData.specialty.trim(),
          bio: formData.bio.trim(),
          assignedCourses: formData.assignedCourses,
        });
        setInstructors((prev) =>
          prev.map((ins) => (ins._id === updated._id ? { ...ins, ...updated } : ins))
        );
        addToast({ type: 'success', message: 'تم تحديث بيانات وصلاحيات المدرب بنجاح' });
        setIsFormOpen(false);
      } else {
        const payload = {
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          specialty: formData.specialty.trim(),
          bio: formData.bio.trim(),
          assignedCourses: formData.assignedCourses,
        };
        if (formData.password.trim()) {
          payload.password = formData.password.trim();
        }
        const result = await createInstructor(payload);
        addToast({ type: 'success', message: 'تم إنشاء حساب المدرب بنجاح!' });
        setIsFormOpen(false);
        setCredentialsModal({
          title: 'بيانات دخول المدرب الجديد',
          fullName: result.instructor.fullName,
          email: result.instructor.email,
          code: result.instructor.instructorCode,
          tempPassword: result.tempPassword,
        });
        await loadData();
      }
    } catch (err) {
      addToast({
        type: 'error',
        message: err.response?.data?.message || 'فشل حفظ بيانات المدرب',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetPassword = async (ins) => {
    if (!window.confirm(`هل تريد توليد كلمة مرور مؤقتة جديدة للمدرب "${ins.fullName}"؟`)) {
      return;
    }
    try {
      const res = await resetInstructorPassword(ins._id, {});
      setCredentialsModal({
        title: 'تم إعادة تعيين كلمة المرور',
        fullName: res.fullName,
        email: res.email,
        code: res.instructorCode,
        tempPassword: res.tempPassword,
      });
      addToast({ type: 'success', message: 'تم توليد كلمة مرور مؤقتة جديدة' });
      loadData();
    } catch {
      addToast({ type: 'error', message: 'فشل إعادة تعيين كلمة المرور' });
    }
  };

  const handleResetSession = async (ins) => {
    try {
      await resetInstructorSession(ins._id);
      addToast({ type: 'success', message: `تم فك جلسة المدرب (${ins.fullName})` });
      loadData();
    } catch {
      addToast({ type: 'error', message: 'فشل إعادة ضبط الجلسة' });
    }
  };

  const handleToggleActive = async (ins) => {
    try {
      const updated = await toggleInstructorActive(ins._id);
      addToast({
        type: 'info',
        message: updated.isActive ? 'تم تنشيط حساب المدرب' : 'تم تجميد حساب المدرب',
      });
      loadData();
    } catch {
      addToast({ type: 'error', message: 'فشل تغيير حالة الحساب' });
    }
  };

  const handleDelete = async (ins) => {
    if (!window.confirm(`هل أنت متأكد من حذف حساب المدرب "${ins.fullName}"؟`)) return;
    try {
      await deleteInstructor(ins._id);
      addToast({ type: 'info', message: 'تم حذف حساب المدرب بنجاح' });
      setInstructors((prev) => prev.filter((item) => item._id !== ins._id));
    } catch {
      addToast({ type: 'error', message: 'فشل حذف حساب المدرب' });
    }
  };

  const copyText = (txt, msg = 'تم النسخ') => {
    navigator.clipboard.writeText(txt);
    addToast({ type: 'info', message: msg });
  };

  const copyAllCredentials = () => {
    if (!credentialsModal) return;
    const text = `بيانات دخول بوابة المدرب - DevNest Academy\nالاسم: ${credentialsModal.fullName}\nكود المدرب: ${credentialsModal.code}\nالبريد: ${credentialsModal.email}\nكلمة المرور المؤقتة: ${credentialsModal.tempPassword}\nرابط الدخول: ${window.location.origin}/login`;
    copyText(text, 'تم نسخ بيانات الدخول كاملة للمشاركة!');
  };

  const filteredInstructors = instructors.filter((ins) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      ins.fullName?.toLowerCase().includes(q) ||
      ins.email?.toLowerCase().includes(q) ||
      ins.instructorCode?.toLowerCase().includes(q) ||
      ins.specialty?.toLowerCase().includes(q)
    );
  });

  const totalPendingReviews = instructors.reduce(
    (sum, ins) => sum + (ins.stats?.pendingReviewsCount || 0),
    0
  );

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>إدارة المدربين وتعيين المسارات</h1>
          <p className={styles.pageSubtitle}>
            إنشاء حسابات المدربين من الإدارة، ربط كل مدرب بمساره، ومراقبة مراجعات الكود والنشاط.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={openCreateModal}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
        >
          <UserPlus size={17} />
          <span>إضافة مدرب جديد</span>
        </Button>
      </div>

      {/* Summary Bar */}
      <div className={styles.summaryRow}>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>إجمالي المدربين</span>
          <strong className={styles.summaryVal}>{instructors.length}</strong>
        </div>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>مدربون نشطون</span>
          <strong className={styles.summaryVal}>
            {instructors.filter((i) => i.isActive).length}
          </strong>
        </div>
        <div className={styles.summaryCard}>
          <span className={styles.summaryLabel}>مراجعات كود معلقة</span>
          <strong className={styles.summaryVal}>{totalPendingReviews}</strong>
        </div>
        <div className={styles.searchBox}>
          <Search size={16} className={styles.searchIcon} />
          <input
            id="instructorSearchInput"
            name="instructorSearch"
            type="text"
            className={styles.searchInput}
            placeholder="بحث بالاسم، الكود (DN-INS)، أو التخصص..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Instructors Grid */}
      {isLoading ? (
        <div className={styles.cardsGrid}>
          <Skeleton variant="card" height="220px" />
          <Skeleton variant="card" height="220px" />
          <Skeleton variant="card" height="220px" />
        </div>
      ) : filteredInstructors.length > 0 ? (
        <div className={styles.cardsGrid}>
          {filteredInstructors.map((ins) => (
            <Card
              key={ins._id}
              variant="elevated"
              padding="md"
              className={`${styles.insCard} ${!ins.isActive ? styles['insCard--suspended'] : ''}`}
            >
              {/* Card Top Identity */}
              <div className={styles.cardTop}>
                <div className={styles.insIdentity}>
                  <div className={styles.avatar}>
                    {ins.fullName?.trim()?.slice(0, 1) || 'م'}
                  </div>
                  <div className={styles.nameBlock}>
                    <h3 className={styles.insName}>{ins.fullName}</h3>
                    <span className={styles.insSpecialty}>
                      {ins.specialty || 'مدرب تقني معتمد'}
                    </span>
                  </div>
                </div>

                <Badge variant={ins.isActive ? 'success' : 'danger'} size="sm">
                  {ins.isActive ? 'نشط' : 'مجمد'}
                </Badge>
              </div>

              {/* Code & Email */}
              <div className={styles.codeStrip}>
                <div className={styles.codeWrap}>
                  <span className={styles.codeValue} dir="ltr">
                    {ins.instructorCode || 'DN-INS'}
                  </span>
                  {ins.instructorCode && (
                    <button
                      type="button"
                      className={styles.iconBtn}
                      onClick={() => copyText(ins.instructorCode, `تم نسخ الكود: ${ins.instructorCode}`)}
                      title="نسخ كود المدرب"
                    >
                      <Copy size={13} />
                    </button>
                  )}
                </div>
                <span className={styles.emailText} dir="ltr">
                  {ins.email}
                </span>
              </div>

              {/* Assigned Tracks */}
              <div className={styles.tracksBlock}>
                <span className={styles.tracksLabel}>المسارات المعينة:</span>
                <div className={styles.trackBadges}>
                  {(ins.assignedCourses || []).map((c) => (
                    <Badge key={c._id} variant="info" size="sm">
                      {getTrackShortTitle(c)}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Track Workload Mini KPIs */}
              <div className={styles.metricsRow}>
                <span className={styles.metricChip}>
                  <Users size={13} />
                  <span>{ins.stats?.studentsCount || 0} طالب</span>
                </span>
                <span className={styles.metricChip}>
                  <Video size={13} />
                  <span>{ins.stats?.lessonsCount || 0} محاضرة</span>
                </span>
                <span className={styles.metricChip}>
                  <ClipboardCheck size={13} />
                  <span>{ins.stats?.pendingReviewsCount || 0} بانتظار المراجعة</span>
                </span>
              </div>

              {/* Actions */}
              <div className={styles.cardActions}>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => openEditModal(ins)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                >
                  <Pencil size={13} />
                  <span>تعديل المسارات</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleResetPassword(ins)}
                  title="إعادة تعيين كلمة المرور"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                >
                  <KeyRound size={13} />
                  <span>كلمة المرور</span>
                </Button>
                {ins.hasActiveSession && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleResetSession(ins)}
                    title="فك تعليق الجلسة"
                  >
                    <RotateCcw size={13} />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleToggleActive(ins)}
                >
                  {ins.isActive ? 'تجميد' : 'تنشيط'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(ins)}
                  style={{ color: 'var(--color-danger)' }}
                  title="حذف الحساب"
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card variant="flat" padding="lg" className={styles.emptyCard}>
          <h3>لا يوجد مدربون مسجلون حالياً</h3>
          <p>ابدأ بإنشاء حسابات مدربين وتعيين كل مدرب على مساره الخاص لمتابعة الطلاب والمهام.</p>
          <Button variant="primary" onClick={openCreateModal} style={{ marginTop: '14px' }}>
            + إنشاء أول حساب مدرب
          </Button>
        </Card>
      )}

      {/* Create / Edit Instructor Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingInstructor ? `تعديل المدرب: ${editingInstructor.fullName}` : 'إنشاء حساب مدرب جديد'}
        size="md"
      >
        <form onSubmit={handleSave} className={styles.modalForm}>
          <div className={styles.formGrid2}>
            <Input
              label="الاسم الكامل *"
              placeholder="مثال: م. كريم أشرف"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              error={formErrors.fullName}
            />
            <Input
              label="التخصص الوظيفي"
              placeholder="مثال: Senior Front-End Engineer"
              value={formData.specialty}
              onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
            />
          </div>

          <div className={styles.formGrid2}>
            <Input
              label="البريد الإلكتروني *"
              type="email"
              placeholder="instructor@devnest.academy"
              dir="ltr"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              error={formErrors.email}
            />
            <Input
              label="رقم الواتساب / الهاتف"
              placeholder="01012345678"
              dir="ltr"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>

          {!editingInstructor && (
            <Input
              label="كلمة المرور (اختياري — يُولَّد تلقائياً إن تُرك فارغاً)"
              type="text"
              placeholder="مثال: DevNest@2026"
              dir="ltr"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              error={formErrors.password}
            />
          )}

          <div className={styles.tracksPickerSection}>
            <label className={styles.tracksPickerLabel}>
              تعيين المسارات التدريبية لهذا المدرب *
            </label>
            <div className={styles.tracksCheckGrid}>
              {courses.map((c) => {
                const selected = formData.assignedCourses.includes(c._id);
                return (
                  <button
                    key={c._id}
                    type="button"
                    onClick={() => toggleCourseInForm(c._id)}
                    className={`${styles.trackChipBtn} ${
                      selected ? styles['trackChipBtn--active'] : ''
                    }`}
                  >
                    <CheckCircle2 size={15} />
                    <span>{getTrackShortTitle(c)}</span>
                  </button>
                );
              })}
            </div>
            {formErrors.assignedCourses && (
              <span className={styles.errorText}>{formErrors.assignedCourses}</span>
            )}
          </div>

          <div className={styles.modalFooterActions}>
            <Button type="button" variant="ghost" onClick={() => setIsFormOpen(false)}>
              إلغاء
            </Button>
            <Button type="submit" variant="primary" loading={isSaving}>
              {editingInstructor ? 'حفظ التغييرات' : 'إنشاء الحساب وتعيين المسارات'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Generated Credentials Modal */}
      <Modal
        isOpen={!!credentialsModal}
        onClose={() => setCredentialsModal(null)}
        title={credentialsModal?.title || 'بيانات دخول المدرب'}
        size="sm"
      >
        {credentialsModal && (
          <div className={styles.credsBox}>
            <p className={styles.credsHint}>
              انسخ هذه البيانات وأرسلها للمدرب للدخول مباشرة إلى لوحة التحكم الخاصة بمساره عبر{' '}
              <bdi dir="ltr">/login</bdi>.
            </p>
            <div className={styles.credsCard}>
              <div className={styles.credsRow}>
                <span>الاسم:</span>
                <strong>{credentialsModal.fullName}</strong>
              </div>
              <div className={styles.credsRow}>
                <span>كود المدرب:</span>
                <strong dir="ltr">{credentialsModal.code}</strong>
              </div>
              <div className={styles.credsRow}>
                <span>البريد:</span>
                <strong dir="ltr">{credentialsModal.email}</strong>
              </div>
              <div className={styles.credsRow}>
                <span>كلمة المرور:</span>
                <strong dir="ltr" className={styles.credsPass}>
                  {credentialsModal.tempPassword}
                </strong>
              </div>
            </div>
            <div className={styles.modalFooterActions}>
              <Button variant="secondary" onClick={() => setCredentialsModal(null)}>
                إغلاق
              </Button>
              <Button
                variant="primary"
                onClick={copyAllCredentials}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <Copy size={14} />
                <span>نسخ بيانات الدخول</span>
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
