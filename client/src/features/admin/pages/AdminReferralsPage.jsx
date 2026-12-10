import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Gift,
  Users,
  CheckCircle2,
  TrendingUp,
  Link2,
  Copy,
  MessageSquare,
  Eye,
  ExternalLink,
  X,
} from 'lucide-react';
import { Card, Badge, Button, Input, Skeleton } from '@/components/ui';
import StatCard from '../components/StatCard';
import { getReferralAnalytics, getAdminCourses } from '../api/admin.api';
import { useToast } from '@/components/ui/Toast';
import styles from './AdminReferralsPage.module.css';

/**
 * Admin Marketing & Referral Code Analytics Page.
 * Tracks referral codes, paid conversions, and generates shareable ?ref= links.
 */
export default function AdminReferralsPage() {
  const { addToast } = useToast();

  const [summary, setSummary] = useState({
    totalCodes: 0,
    totalReferred: 0,
    totalPaid: 0,
    pendingReferred: 0,
    conversionRate: 0,
  });
  const [codes, setCodes] = useState([]);
  const [selectedCode, setSelectedCode] = useState('');
  const [selectedApplicants, setSelectedApplicants] = useState([]);
  const [courses, setCourses] = useState([]);

  const [search, setSearch] = useState('');
  const [partnerCodeInput, setPartnerCodeInput] = useState('');
  const [targetTrackSlug, setTargetTrackSlug] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  const loadAnalytics = useCallback(async () => {
    setIsLoading(true);
    try {
      const [analytics, courseList] = await Promise.all([
        getReferralAnalytics({ search }),
        getAdminCourses().catch(() => []),
      ]);
      setSummary(
        analytics.summary || {
          totalCodes: 0,
          totalReferred: 0,
          totalPaid: 0,
          pendingReferred: 0,
          conversionRate: 0,
        }
      );
      setCodes(analytics.codes || []);
      if (courseList?.length) setCourses(courseList);
    } catch {
      addToast({ type: 'error', message: 'فشل تحميل إحصائيات التسويق والإحالات' });
    } finally {
      setIsLoading(false);
    }
  }, [search, addToast]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const handleInspectCode = async (code) => {
    if (selectedCode === code) {
      setSelectedCode('');
      setSelectedApplicants([]);
      return;
    }
    setSelectedCode(code);
    setIsLoadingDetails(true);
    try {
      const data = await getReferralAnalytics({ search, code });
      setSelectedApplicants(data.selectedCodeApplicants || []);
    } catch {
      addToast({ type: 'error', message: 'تعذر تحميل المسجلين بهذا الكود' });
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const buildReferralUrl = (rawCode, trackSlug = '') => {
    const clean = (rawCode || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!clean || clean.length < 2) return '';
    const base = trackSlug ? `/register/${trackSlug}` : '/register';
    return `${window.location.origin}${base}?ref=${encodeURIComponent(clean)}`;
  };

  const handleCopyReferralLink = (rawCode, trackSlug = '') => {
    const url = buildReferralUrl(rawCode, trackSlug);
    if (!url) {
      addToast({
        type: 'warning',
        message: 'اكتب كود تسويق صحيح (حرفين إنجليزي على الأقل بدون مسافات)',
      });
      return;
    }
    navigator.clipboard.writeText(url);
    addToast({ type: 'success', message: `تم نسخ رابط الدعوة بنجاح` });
  };

  const previewUrl = buildReferralUrl(partnerCodeInput, targetTrackSlug);

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>التسويق وأكواد الدعوة (Referrals)</h1>
          <p className={styles.pageSubtitle}>
            توليد روابط دعوة للمسوّقين والطلاب، ومتابعة أعداد المسجلين والمدفوعين لكل كود لحساب العروض والمكافآت.
          </p>
        </div>

        <Link to="/admin/applicants" className={styles.backApplicantsLink}>
          <Button variant="secondary" size="md">
            الانتقال إلى إدارة المتقدمين ←
          </Button>
        </Link>
      </div>

      {/* Summary KPIs */}
      <div className={styles.statsGrid}>
        <StatCard
          title="أكواد التسويق النشطة"
          value={summary.totalCodes}
          icon={<Gift size={18} />}
          subtitle="عدد الأكواد المستخدمة"
          variant="primary"
        />
        <StatCard
          title="إجمالي المسجلين بالإحالة"
          value={summary.totalReferred}
          icon={<Users size={18} />}
          subtitle={`${summary.pendingReferred} بانتظار الدفع`}
          variant="accent"
        />
        <StatCard
          title="اشتراكات مدفوعة ومفعلة"
          value={summary.totalPaid}
          icon={<CheckCircle2 size={18} />}
          subtitle="المستحقة للعروض والمكافآت"
          variant="success"
        />
        <StatCard
          title="نسبة التحويل للدفع"
          value={`${summary.conversionRate}%`}
          icon={<TrendingUp size={18} />}
          subtitle="من مسجل إلى مدفوع"
          variant="warning"
        />
      </div>

      {/* Referral Link Generator */}
      <Card variant="elevated" padding="lg" className={styles.generatorCard}>
        <div className={styles.generatorHeader}>
          <div className={styles.generatorTitleRow}>
            <Link2 size={18} className={styles.generatorIcon} />
            <div>
              <h2 className={styles.sectionTitle}>مولّد روابط التسويق والدعوة</h2>
              <p className={styles.sectionSub}>
                اكتب أي كود (اسم المسوّق أو كود الطالب مثل DN-FE-26-001) واختر المسار لنسخ رابط جاهز للمشاركة.
              </p>
            </div>
          </div>
        </div>

        <div className={styles.generatorGrid}>
          <div className={styles.fieldBox}>
            <label htmlFor="refPartnerCode" className={styles.fieldLabel}>
              كود المسوّق أو الصديق
            </label>
            <input
              id="refPartnerCode"
              type="text"
              dir="ltr"
              maxLength={40}
              className={styles.codeInput}
              placeholder="مثال: AHMED10"
              value={partnerCodeInput}
              onChange={(e) => setPartnerCodeInput(e.target.value.toUpperCase())}
            />
          </div>

          <div className={styles.fieldBox}>
            <label htmlFor="refTrackSelect" className={styles.fieldLabel}>
              المسار المستهدف في الرابط
            </label>
            <select
              id="refTrackSelect"
              className={styles.trackSelect}
              value={targetTrackSlug}
              onChange={(e) => setTargetTrackSlug(e.target.value)}
            >
              <option value="">صفحة التسجيل العامة (جميع المسارات)</option>
              {courses.map((c) => (
                <option key={c._id} value={c.slug}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.generatorActions}>
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => handleCopyReferralLink(partnerCodeInput, targetTrackSlug)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              <Copy size={15} />
              <span>نسخ رابط الدعوة</span>
            </Button>

            {previewUrl && (
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `سجّل الآن في معسكرات DevNest Academy العملية عبر رابط الدعوة الخاص بي:\n${previewUrl}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.waShareBtn}
              >
                <MessageSquare size={15} />
                <span>واتساب</span>
              </a>
            )}
          </div>
        </div>

        {previewUrl && (
          <div className={styles.previewUrlBar} dir="ltr">
            <code>{previewUrl}</code>
          </div>
        )}
      </Card>

      {/* Codes Leaderboard / Analytics Table */}
      <Card variant="elevated" padding="none" className={styles.tableCard}>
        <div className={styles.tableToolbar}>
          <h2 className={styles.sectionTitle}>سجل أداء الأكواد والمسوّقين</h2>
          <div className={styles.searchWrap}>
            <Input
              placeholder="ابحث بكود الإحالة..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {isLoading ? (
          <div className={styles.loadingWrap}>
            <Skeleton variant="card" height="220px" />
          </div>
        ) : codes.length > 0 ? (
          <>
            {/* Desktop Table */}
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>كود الدعوة</th>
                    <th>إجمالي المسجلين</th>
                    <th>تم الدفع والتفعيل</th>
                    <th>بانتظار الدفع</th>
                    <th>نسبة التحويل</th>
                    <th>آخر تسجيل</th>
                    <th>الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {codes.map((row) => {
                    const isSelected = selectedCode === row.code;
                    return (
                      <tr
                        key={row.code}
                        className={isSelected ? styles['tr--selected'] : ''}
                      >
                        <td>
                          <code dir="ltr" className={styles.codeBadge}>
                            {row.code}
                          </code>
                        </td>
                        <td>
                          <strong>{row.totalApplicants}</strong> طالب
                        </td>
                        <td>
                          <Badge variant={row.paidApplicants > 0 ? 'success' : 'neutral'} size="sm">
                            {row.paidApplicants} مدفوع
                          </Badge>
                        </td>
                        <td>{row.pendingApplicants}</td>
                        <td>
                          <span className={styles.convPill}>{row.conversionRate}%</span>
                        </td>
                        <td className={styles.dateCell}>
                          {row.latestAt ? new Date(row.latestAt).toLocaleDateString('ar-EG') : '—'}
                        </td>
                        <td>
                          <div className={styles.rowActions}>
                            <button
                              type="button"
                              className={styles.actionBtn}
                              onClick={() => handleInspectCode(row.code)}
                            >
                              <Eye size={13} />
                              <span>{isSelected ? 'إخفاء القائمة' : 'عرض المسجلين'}</span>
                            </button>
                            <button
                              type="button"
                              className={styles.actionBtn}
                              onClick={() => handleCopyReferralLink(row.code, targetTrackSlug)}
                              title="نسخ رابط الدعوة"
                            >
                              <Copy size={13} />
                              <span>نسخ الرابط</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Cards */}
            <div className={styles.mobileCardsList}>
              {codes.map((row) => {
                const isSelected = selectedCode === row.code;
                return (
                  <div
                    key={row.code}
                    className={`${styles.mobileCodeCard} ${isSelected ? styles['mobileCodeCard--selected'] : ''}`}
                  >
                    <div className={styles.mobileCardTop}>
                      <code dir="ltr" className={styles.codeBadge}>
                        {row.code}
                      </code>
                      <Badge variant={row.paidApplicants > 0 ? 'success' : 'neutral'} size="sm">
                        {row.paidApplicants} مدفوع / {row.totalApplicants} مسجل
                      </Badge>
                    </div>

                    <div className={styles.mobileCardMeta}>
                      <span>نسبة التحويل: {row.conversionRate}%</span>
                      <span>
                        آخر تسجيل: {row.latestAt ? new Date(row.latestAt).toLocaleDateString('ar-EG') : '—'}
                      </span>
                    </div>

                    <div className={styles.mobileCardActions}>
                      <button
                        type="button"
                        className={styles.actionBtn}
                        onClick={() => handleInspectCode(row.code)}
                      >
                        <Eye size={13} />
                        <span>{isSelected ? 'إخفاء' : 'عرض المسجلين'}</span>
                      </button>
                      <button
                        type="button"
                        className={styles.actionBtn}
                        onClick={() => handleCopyReferralLink(row.code, targetTrackSlug)}
                      >
                        <Copy size={13} />
                        <span>نسخ الرابط</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className={styles.emptyState}>
            <Gift size={40} className={styles.emptyIcon} />
            <h3>لا توجد تسجيلات بأكواد دعوة حتى الآن</h3>
            <p>
              استخدم مولّد الروابط بالأعلى لإنشاء كود لأول مسوّق أو طالب، وسيظهر هنا تلقائياً كل من يسجّل من خلاله.
            </p>
          </div>
        )}
      </Card>

      {/* Selected Code Referred Applicants Drawer/Panel */}
      {selectedCode && (
        <Card variant="elevated" padding="lg" className={styles.detailsPanel}>
          <div className={styles.detailsHeader}>
            <div className={styles.detailsTitleWrap}>
              <h3 className={styles.sectionTitle}>
                المسجلون عبر الكود <code dir="ltr" className={styles.codeBadge}>{selectedCode}</code>
              </h3>
              <span className={styles.sectionSub}>
                مراجعة سريعة للطلاب القادمين من هذا الكود وحالة الدفع لكل منهم.
              </span>
            </div>

            <div className={styles.detailsHeaderActions}>
              <Link to={`/admin/applicants?referralCode=${encodeURIComponent(selectedCode)}`}>
                <Button
                  variant="primary"
                  size="sm"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <ExternalLink size={14} />
                  <span>فتح وتأكيد الدفع في المتقدمين</span>
                </Button>
              </Link>
              <button
                type="button"
                className={styles.closePanelBtn}
                onClick={() => {
                  setSelectedCode('');
                  setSelectedApplicants([]);
                }}
                aria-label="إغلاق"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {isLoadingDetails ? (
            <Skeleton variant="card" height="140px" />
          ) : selectedApplicants.length > 0 ? (
            <div className={styles.referredList}>
              {selectedApplicants.map((app) => {
                const isPaid = app.paymentStatus === 'paid';
                return (
                  <div key={app._id} className={styles.referredRow}>
                    <div className={styles.referredInfo}>
                      <strong>{app.fullName}</strong>
                      <span className={styles.referredMeta} dir="ltr">
                        {app.phone} • {app.email}
                      </span>
                      <span className={styles.referredTrack}>
                        {app.courseId?.title || 'معسكر DevNest'}
                      </span>
                    </div>
                    <div className={styles.referredStatus}>
                      <Badge variant={isPaid ? 'success' : 'warning'} size="sm">
                        {isPaid ? 'تم الدفع ✓' : 'غير مدفوع'}
                      </Badge>
                      <span className={styles.dateCell}>
                        {new Date(app.createdAt).toLocaleDateString('ar-EG')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className={styles.sectionSub}>لا توجد طلبات مسجلة لهذا الكود.</p>
          )}
        </Card>
      )}
    </div>
  );
}
