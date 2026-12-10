import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Sparkles,
  ShieldCheck,
  Send,
  ArrowRight,
  ArrowLeft,
  ArrowUpLeft,
  Copy,
  Check,
  PhoneCall,
  Layers,
  Award,
  Zap,
  Lock,
  Share2,
  X,
  MessageCircle,
  ExternalLink,
  Globe,
  BookOpen,
  FolderGit2,
  ChevronDown,
  Compass,
  ArrowUp,
  Sun,
  Moon,
  Gift,
} from 'lucide-react';
import { Logo, PillCTA, Skeleton, CourseVisualBanner } from '@/components/ui';
import { useTheme } from '@/app/ThemeContext';
import SEO from '@/components/seo/SEO';
import { useToast } from '@/components/ui/Toast';
import { getCourses, getCourseBySlug } from '@/features/landing/api/courses.api';
import { submitRegistration } from '../api/registration.api';
import { splitBidiTitle } from '@/lib/helpers';
import academyLogo from '@/assets/logoo.png';
import styles from './RegisterPage.module.css';

const TRACK_TECH_STACK = {
  'frontend-development': ['HTML5', 'CSS3', 'Bootstrap 5', 'JavaScript ES6+', 'React'],
  'backend-development': ['Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'Docker'],
  'fullstack-development': ['HTML/CSS/BS', 'React', 'Node.js', 'Express', 'MongoDB'],
  'ai-machine-learning': ['Python', 'PyTorch', 'Machine Learning', 'LLMs', 'NLP'],
  'data-analysis': ['Advanced SQL', 'Python Pandas', 'Power BI', 'Data Modeling'],
  'software-testing-qa': ['Manual QA', 'Cypress', 'Playwright', 'Postman API', 'Jira'],
};

const TRACK_VISUAL_LABEL = {
  'frontend-development': 'FRONT-END TRACK',
  'backend-development': 'BACK-END TRACK',
  'fullstack-development': 'FULL-STACK MERN',
  'ai-machine-learning': 'AI & ML LABS',
  'data-analysis': 'DATA & BI SUITE',
  'software-testing-qa': 'QA AUTOMATION',
};

const TRACK_SELECT_LABEL = {
  'frontend-development': 'Front-End - تطوير الواجهات الأمامية',
  'backend-development': 'Back-End - تطوير الأنظمة الخلفية',
  'fullstack-development': 'Full-Stack - تطوير الويب المتكامل',
  'ai-machine-learning': 'AI & ML - الذكاء الاصطناعي',
  'data-analysis': 'Data Analysis - تحليل البيانات',
  'software-testing-qa': 'QA Testing - اختبار الجودة',
};

export default function RegisterPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { addToast } = useToast();
  const { theme, toggleTheme } = useTheme();

  const urlReferralCode = (searchParams.get('ref') || searchParams.get('code') || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 40);

  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [loading, setLoading] = useState(true);

  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [copiedShareUrl, setCopiedShareUrl] = useState(false);
  const [activeInfoTab, setActiveInfoTab] = useState('offer'); // 'offer' | 'tech' | 'support'
  const [expandedModuleIdx, setExpandedModuleIdx] = useState(0);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    age: '',
    experienceLevel: 'beginner',
    goals: '',
    paymentMethod: 'vodafone_cash',
    referralCode: urlReferralCode,
  });

  useEffect(() => {
    if (urlReferralCode) {
      setFormData((prev) =>
        prev.referralCode ? prev : { ...prev, referralCode: urlReferralCode }
      );
    }
  }, [urlReferralCode]);

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [successInfo, setSuccessInfo] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchCoursesList = async () => {
      try {
        setLoading(true);
        const data = await getCourses();
        if (!isMounted) return;
        const coursesList = data || [];
        setCourses(coursesList);

        if (coursesList.length > 0) {
          let matched = null;
          if (slug) {
            matched = coursesList.find((c) => c.slug === slug.toLowerCase());
          }
          if (!matched) {
            matched =
              coursesList.find((c) => c.slug === 'frontend-development') ||
              coursesList.find((c) => c.isRegistrationOpen) ||
              coursesList[0];
          }

          if (matched) {
            if (!matched.roadmap || matched.roadmap.length === 0) {
              try {
                const fullDetails = await getCourseBySlug(matched.slug);
                if (fullDetails) matched = { ...matched, ...fullDetails };
              } catch { }
            }
            setSelectedCourse(matched);
          }
        }
      } catch (err) {
        console.error('Failed to load courses for registration:', err);
        addToast({ type: 'error', message: 'تعذر تحميل بيانات المسارات التدريبية' });
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchCoursesList();
    return () => {
      isMounted = false;
    };
  }, [slug]);

  const handleCourseChange = async (courseId) => {
    let course = courses.find((c) => c._id === courseId);
    if (course) {
      if (!course.roadmap || course.roadmap.length === 0) {
        try {
          const fullDetails = await getCourseBySlug(course.slug);
          if (fullDetails) course = { ...course, ...fullDetails };
        } catch { }
      }
      setSelectedCourse(course);
      const refSuffix = formData.referralCode.trim()
        ? `?ref=${encodeURIComponent(formData.referralCode.trim().toUpperCase())}`
        : '';
      navigate(`/register/${course.slug}${refSuffix}`, { replace: true });
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const validate = () => {
    const errs = {};
    const nameTrimmed = formData.fullName.trim();
    if (!nameTrimmed || nameTrimmed.split(/\s+/).length < 2) {
      errs.fullName = 'يرجى كتابة الاسم ثنائياً أو ثلاثياً على الأقل';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim() || !emailRegex.test(formData.email.trim())) {
      errs.email = 'يرجى إدخال بريد إلكتروني صحيح';
    }

    const phoneClean = formData.phone.trim().replace(/\s+/g, '');
    if (!phoneClean || phoneClean.length < 9) {
      errs.phone = 'يرجى إدخال رقم هاتف وواتساب صحيح لتأكيد الحجز';
    }

    if (formData.age && (Number(formData.age) < 14 || Number(formData.age) > 70)) {
      errs.age = 'العمر يجب أن يكون بين 14 و 70 عاماً';
    }

    if (!selectedCourse?._id) {
      errs.course = 'يرجى اختيار المسار التدريبي';
    }

    const refClean = formData.referralCode.trim().toUpperCase();
    if (refClean && !/^[A-Z0-9_-]{2,40}$/.test(refClean)) {
      errs.referralCode = 'كود الدعوة يجب أن يكون بحروف إنجليزية وأرقام فقط (من حرفين على الأقل وبدون مسافات)';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || !selectedCourse?._id) return;

    if (!selectedCourse.isRegistrationOpen) {
      addToast({
        type: 'warning',
        message: 'عذراً، باب التسجيل في هذا المسار مغلق حالياً وسيبدأ قريباً.',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        courseId: selectedCourse._id,
        fullName: formData.fullName.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        age: formData.age ? Number(formData.age) : undefined,
        experienceLevel: formData.experienceLevel,
        goals: formData.goals.trim(),
        preferredPaymentMethod: formData.paymentMethod,
        background: `طريقة الدفع المفضلة: ${formData.paymentMethod}`,
        referralSource: formData.referralCode.trim()
          ? 'referral_code'
          : 'social_media_registration_page',
        referralCode: formData.referralCode.trim().toUpperCase(),
      };

      const res = await submitRegistration(payload);
      setIsSuccess(true);
      setSuccessInfo(res.data);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      addToast({
        type: 'success',
        message: 'تم تسجيل طلبك بنجاح! سنتواصل معك عبر واتساب لتأكيد الحجز.',
      });
    } catch (err) {
      const msg =
        err.response?.data?.message || 'حدث خطأ أثناء إرسال طلب التسجيل. يرجى المحاولة مرة أخرى.';
      addToast({ type: 'error', message: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyCode = (code) => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    addToast({ type: 'info', message: 'تم نسخ كود الطلب إلى الحافظة' });
    setTimeout(() => setCopiedCode(false), 2500);
  };

  // Pricing calculations
  const hasOffer = Boolean(selectedCourse?.hasOffer && selectedCourse?.offerPrice);
  const displayPrice = hasOffer ? selectedCourse.offerPrice : selectedCourse?.price || 3500;
  const originalPrice = selectedCourse?.price || 4500;
  const savingsAmount = hasOffer && originalPrice > displayPrice ? originalPrice - displayPrice : 0;
  const discountPercent =
    hasOffer && originalPrice > 0 ? Math.round((savingsAmount / originalPrice) * 100) : 0;

  const defaultFeatures = [
    'تدريب عملي مكثف على متطلبات سوق العمل',
    'مراجعة كود فردية 1:1 عبر GitHub لكل مشروع',
    'بناء 5 مشاريع واقعية تضاف مباشرة للبورتفوليو',
    'جلسات متابعة أسبوعية مباشرة + شهادة معتمدة',
  ];
  const featuresList =
    selectedCourse?.features && selectedCourse.features.length > 0
      ? selectedCourse.features
      : defaultFeatures;

  const techStack = selectedCourse?.slug
    ? TRACK_TECH_STACK[selectedCourse.slug] || ['HTML5', 'CSS3', 'JavaScript', 'React']
    : [];

  const modules = selectedCourse?.roadmap || [];
  const isOpen = selectedCourse ? selectedCourse.isRegistrationOpen : true;

  const handleScrollToForm = () => {
    const el = document.getElementById('register-form-card');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const whatsappNumber = selectedCourse?.whatsappSupportNumber || '201014176434';
  const whatsappInquiryUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `مرحباً، أود الاستفسار عن تفاصيل التسجيل في ${selectedCourse?.title || 'معسكرات DevNest Academy'}`
  )}`;

  const whatsappConfirmUrl = successInfo
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
      `مرحباً فريق أكاديمية DevNest، قمت بحجز مقعدي في "${selectedCourse?.title}" باسم "${formData.fullName}"، كود التسجيل: (${successInfo.registrationId}). أود تأكيد الحجز وإتمام الخطوات التالية.`
    )}`
    : '#';

  // Dynamic SEO and Social Share Data
  const isFrontEnd = selectedCourse?.slug === 'frontend-development';
  const siteOrigin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://dev-nest-academy.vercel.app';
  const shareUrl = `${siteOrigin}/register/${selectedCourse?.slug || 'frontend-development'}`;

  const pageTitle = isFrontEnd
    ? 'سجّل الآن في معسكر تطوير الواجهات الأمامية (Front-End Bootcamp) | DevNest Academy'
    : `سجّل الآن في ${selectedCourse?.title || 'معسكرات DevNest Academy'}`;

  const shareTitle = pageTitle;

  const pageDescription = isFrontEnd
    ? `احجز مقعدك في معسكر الـ Front-End الشامل لعام 2026 (HTML5, CSS3, Bootstrap 5, Modern JavaScript, React). تدريب عملي مكثف 4 أشهر مع مراجعات كود فردية 1:1، بناء 5 مشاريع واقعية، وشهادة معتمدة. ${hasOffer
      ? `عرض الحجز المبكر متاح الآن بـ ${displayPrice} ج.م بدلاً من ${originalPrice} ج.م (${selectedCourse?.offerBadge})!`
      : `الاستثمار التدريبي: ${displayPrice} ج.م.`
    }`
    : `${selectedCourse?.shortDescription || 'احجز مقعدك في الدفعة الأولى لعام 2026'}. تدريب عملي مكثف ومراجعات كود فردية 1:1.`;

  const shareText = `${pageTitle}\n\n${pageDescription}\n\nسجل مقعدك مباشرة عبر الرابط:\n${shareUrl}`;

  const handleShareClick = async () => {
    if (navigator.share && typeof navigator.canShare === 'function') {
      const shareData = {
        title: pageTitle,
        text: shareText,
        url: shareUrl,
      };
      if (navigator.canShare(shareData)) {
        try {
          await navigator.share(shareData);
          return;
        } catch (err) {
          if (err.name === 'AbortError') return;
        }
      }
    }
    setIsShareModalOpen(true);
  };

  const handleCopyShareLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopiedShareUrl(true);
    addToast({ type: 'success', message: 'تم نسخ رابط صفحة التسجيل بنجاح لمشاركته!' });
    setTimeout(() => setCopiedShareUrl(false), 2500);
  };

  const courseSchema = selectedCourse
    ? {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: selectedCourse.title,
      description: selectedCourse.shortDescription || selectedCourse.description,
      provider: {
        '@type': 'EducationalOrganization',
        name: 'DevNest Academy',
        url: siteOrigin,
        logo: `${siteOrigin}/logo.png`,
      },
      educationalCredentialAwarded: 'شهادة اجتياز وتخرج معتمدة برقم تسلسلي وكود تحقق إلكتروني',
      timeRequired: isFrontEnd ? 'P4M' : 'P3M',
      courseCode: isFrontEnd ? 'DN-FE-2026' : `DN-${selectedCourse.slug}`,
      inLanguage: 'ar',
      teaches: techStack,
      offers: {
        '@type': 'Offer',
        category: 'Paid',
        price: displayPrice,
        priceCurrency: selectedCourse.currency || 'EGP',
        availability: selectedCourse.isRegistrationOpen
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
        url: shareUrl,
        priceValidUntil: selectedCourse.offerEndsAt || '2026-12-31',
      },
    }
    : null;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: siteOrigin },
      { '@type': 'ListItem', position: 2, name: 'المسارات الهندسية', item: `${siteOrigin}/#tracks` },
      { '@type': 'ListItem', position: 3, name: selectedCourse?.title || 'التسجيل في المعسكر', item: shareUrl },
    ],
  };

  const schemasList = [courseSchema, breadcrumbSchema].filter(Boolean);
  const heroTitleParts = splitBidiTitle(selectedCourse?.title || 'معسكرات DevNest Academy');
  const cardTitleParts = splitBidiTitle(selectedCourse?.title || '');
  const visualTag = TRACK_VISUAL_LABEL[selectedCourse?.slug] || 'DEVNEST BOOTCAMP';

  return (
    <div className={styles.pageWrapper}>
      <SEO
        title={pageTitle}
        description={pageDescription}
        canonicalUrl={shareUrl}
        ogImage="/logo.png"
        keywords="معسكر فرونت إند, كورس Front-End, تعلم React, JavaScript, HTML5, CSS3, Bootstrap 5, DevNest Academy, كورس برمجة في مصر, معسكر برمجة 2026"
        schemas={schemasList}
      />

      {/* Architectural Backdrop */}
      <div className={styles.gridBackdrop} aria-hidden="true" />
      <div className={styles.ambientGlow} aria-hidden="true" />

      {/* Top Sticky Pill Header (Consistent with Home Navbar) */}
      <header className={styles.topHeader}>
        <div className={styles.headerContainer}>
          <Link to="/" className={styles.brandLink}>
            <Logo size="md" />
          </Link>

          <div className={styles.headerActions}>
            <button
              type="button"
              onClick={toggleTheme}
              className={styles.themeToggleBtn}
              aria-label={theme === 'dark' ? 'التبديل للوضع النهاري' : 'التبديل للوضع الليلي'}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <button
              type="button"
              className={styles.shareHeaderBtn}
              onClick={handleShareClick}
              title="مشاركة رابط صفحة التسجيل"
              aria-label="مشاركة رابط صفحة التسجيل"
            >
              <Share2 size={15} />
              <span className={styles.headerBtnText}>مشاركة</span>
            </button>

            <a
              href={whatsappInquiryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.whatsappHeaderBtn}
              aria-label="استفسار واتساب"
              title="استفسار واتساب"
            >
              <PhoneCall size={15} />
              <span className={styles.headerBtnText}>واتساب</span>
            </a>

            <Link to="/" className={styles.backHomeBtn}>
              <span>الرئيسية</span>
              <ArrowLeft size={15} />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={styles.mainContent}>
        {/* Minimal Route-Style Hero */}
        <div className={`${styles.pageHeroSection} heroEnter`}>
          <div className={styles.watermarkLayer} aria-hidden="true">
            <span>DEVNEST</span>
          </div>

          <div className={styles.heroTag}>
            <span className={styles.pulseDot} aria-hidden="true" />
            <span>
              {isOpen
                ? `${selectedCourse?.cohortName || 'الدفعة الأولى 2026'} • التسجيل متاح`
                : `${selectedCourse?.cohortName || 'الدفعة القادمة'} • يبدأ قريباً`}
            </span>
          </div>

          <h1 className={styles.pageTitle}>
            احجز مقعدك في{' '}
            <span className={styles.highlightText}>
              <span>{heroTitleParts.main}</span>
              {heroTitleParts.paren && (
                <>
                  {' '}
                  <bdi dir="ltr">{heroTitleParts.paren}</bdi>
                </>
              )}
            </span>
          </h1>

          <p className={styles.pageSubtitle}>
            تدريب عملي 100% ومشاريع حقيقية تضاف لمعرض أعمالك مع مراجعات كود فردية 1:1.
          </p>
        </div>

        {/* Success View OR Clean Two-Column Registration Stage */}
        {isSuccess ? (
          <div className={`${styles.successWrapper} noise-surface heroEnter`}>
            <div className={styles.successIconGlow}>
              <CheckCircle2 size={40} />
            </div>

            <h2 className={styles.successTitle}>تم استلام طلب تسجيلك بنجاح!</h2>
            <p className={styles.successSub}>
              تهانينا <strong>{formData.fullName}</strong>، تم حجز طلبك في{' '}
              <strong>{selectedCourse?.title}</strong>.
            </p>

            {/* Summary Card */}
            <div className={styles.applicationInfoCard}>
              <div className={styles.appInfoRow}>
                <span className={styles.appInfoLabel}>المسار:</span>
                <span className={styles.appInfoVal}>{selectedCourse?.title}</span>
              </div>
              <div className={styles.appInfoRow}>
                <span className={styles.appInfoLabel}>الدفعة:</span>
                <span className={styles.appInfoVal}>{selectedCourse?.cohortName || 'الدفعة الأولى 2026'}</span>
              </div>
              <div className={styles.appInfoRow}>
                <span className={styles.appInfoLabel}>الاستثمار المعتمد:</span>
                <span className={styles.appInfoValPrice}>
                  {displayPrice} {selectedCourse?.currency || 'EGP'}
                  {hasOffer && (
                    <span className={styles.appOfferNote}>({selectedCourse.offerBadge})</span>
                  )}
                </span>
              </div>
              {formData.referralCode.trim() && (
                <div className={styles.appInfoRow}>
                  <span className={styles.appInfoLabel}>كود الدعوة / التسويق:</span>
                  <span className={styles.appInfoVal}>
                    <code dir="ltr">{formData.referralCode.trim().toUpperCase()}</code>
                  </span>
                </div>
              )}
              <div className={styles.appInfoRow}>
                <span className={styles.appInfoLabel}>كود الطلب:</span>
                <span className={styles.appInfoVal}>
                  <code dir="ltr">{successInfo?.registrationId || 'DN-APP-2026'}</code>
                  <button
                    type="button"
                    className={styles.copyCodeBtn}
                    onClick={() => handleCopyCode(successInfo?.registrationId)}
                    title="نسخ كود الطلب"
                  >
                    {copiedCode ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
                  </button>
                </span>
              </div>
            </div>

            <a
              href={whatsappConfirmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.whatsAppDirectBtn}
            >
              <Send size={18} />
              <span>تأكيد الحجز الفوري عبر واتساب</span>
            </a>

            <button
              type="button"
              className={styles.inviteFriendBtn}
              onClick={handleShareClick}
            >
              <Share2 size={16} />
              <span>دعوة صديق للتسجيل في نفس الدفعة</span>
            </button>

            <div className={styles.nextStepsList}>
              <h3 className={styles.nextStepsTitle}>الخطوات التالية:</h3>
              <div className={styles.nextStepItem}>
                <span className={styles.stepNumber}>1</span>
                <span>يتواصل معك فريق القبول عبر واتساب خلال 24 ساعة.</span>
              </div>
              <div className={styles.nextStepItem}>
                <span className={styles.stepNumber}>2</span>
                <span>تأكيد الاشتراك عبر فودافون كاش أو إنستاباي أو التحويل البنكي.</span>
              </div>
              <div className={styles.nextStepItem}>
                <span className={styles.stepNumber}>3</span>
                <span>استلام كود الطالب والدخول مباشرة لبوابة المحاضرات والمهام.</span>
              </div>
            </div>

            <Link to="/" className={styles.backHomeActionBtn}>
              <ArrowRight size={16} />
              <span>العودة للرئيسية</span>
            </Link>
          </div>
        ) : (
          <>
            {/* Prominent Offer Spotlight Strip (Focuses user attention immediately on offers & perks) */}
            <div className={`${styles.offerSpotlight} noise-surface`}>
              <div className={styles.offerSpotlightStart}>
                <span className={styles.offerSpotlightPill}>
                  <Sparkles size={14} />
                  <span>
                    {hasOffer
                      ? `${selectedCourse?.offerBadge || 'عرض الحجز المبكر'}${discountPercent > 0 ? ` • خصم ${discountPercent}%` : ''}`
                      : 'عرض الدفعة الأولى 2026'}
                  </span>
                </span>
                <div className={styles.offerSpotlightText}>
                  <strong>
                    {hasOffer && savingsAmount > 0
                      ? `وفّر ${savingsAmount.toLocaleString()} ج.م واحجز مقعدك بـ ${displayPrice.toLocaleString()} ج.م بدلاً من ${originalPrice.toLocaleString()} ج.م`
                      : `رسوم المعسكر ${displayPrice.toLocaleString()} ${selectedCourse?.currency || 'ج.م'} شاملة المشاريع والمتابعة`}
                  </strong>
                  <span>
                    {selectedCourse?.offerNote || 'متاح تقسيط على دفعتين بدون فوائد + ضمان استرداد 7 أيام.'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleScrollToForm}
                className={styles.offerSpotlightCta}
              >
                <span>احجز بالعرض الآن</span>
                <ArrowUpLeft size={15} />
              </button>
            </div>

            <div className={styles.layoutGrid}>
              {/* ===== START COLUMN: Track Info & Pricing Bento ===== */}
              <div className={styles.infoColumn}>
                {/* Track Switcher */}
                {courses.length > 1 && (
                  <div className={`${styles.trackSelectBar} noise-surface`}>
                    <label htmlFor="trackSelect" className={styles.trackSelectLabel}>
                      تغيير المسار التدريبي:
                    </label>
                    <select
                      id="trackSelect"
                      className={styles.trackSelectBox}
                      value={selectedCourse?._id || ''}
                      onChange={(e) => handleCourseChange(e.target.value)}
                    >
                      {courses.map((c) => {
                        const shortLabel = TRACK_SELECT_LABEL[c.slug] || splitBidiTitle(c.title).main;
                        return (
                          <option key={c._id} value={c._id}>
                            {shortLabel} • {c.isRegistrationOpen ? 'متاح' : 'قريباً'}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                )}

                {loading ? (
                  <div className={styles.courseCard}>
                    <Skeleton variant="card" height="440px" />
                  </div>
                ) : (
                  <div className={`${styles.courseCard} noise-surface`}>
                    {/* Top Route-Style Banner with 3D Track Artwork inside Info Card */}
                    <CourseVisualBanner
                      slug={selectedCourse?.slug}
                      isOpen={isOpen}
                      variant="detail"
                      trackLabel={visualTag}
                    >
                      <div className={styles.bannerMain}>
                        <span className={styles.cohortPill}>
                          <Layers size={13} />
                          <span>{selectedCourse?.cohortName || 'الدفعة الأولى 2026'}</span>
                        </span>
                        <h2 className={styles.courseTitle}>
                          <span>{cardTitleParts.main}</span>
                          {cardTitleParts.paren && (
                            <>
                              {' '}
                              <bdi dir="ltr">{cardTitleParts.paren}</bdi>
                            </>
                          )}
                        </h2>
                      </div>
                    </CourseVisualBanner>

                    <div className={styles.courseCardBody}>
                      {/* Concise Metrics Row */}
                      <div className={styles.metaChips}>
                        <span className={styles.metaChip}>
                          <Clock size={13} className={styles.chipIcon} />
                          <span>{selectedCourse?.duration || '4 أشهر'}</span>
                        </span>
                        <span className={styles.metaChip}>
                          <Award size={13} className={styles.chipIcon} />
                          <span>{selectedCourse?.level || 'من الصفر للاحتراف'}</span>
                        </span>
                        {modules.length > 0 && (
                          <a href="#curriculum-breakdown" className={styles.metaChipLink}>
                            <BookOpen size={13} />
                            <span>المنهج ({modules.length} مراحل)</span>
                            <ChevronDown size={13} />
                          </a>
                        )}
                      </div>

                      {/* Dynamic Offer & Pricing Bento (Always Prominent) */}
                      <div className={`${styles.pricingBox} ${hasOffer ? styles['pricingBox--featured'] : ''}`}>
                        <div className={styles.offerBadgeRow}>
                          <span className={styles.offerBadge}>
                            <Sparkles size={13} />
                            <span>
                              {hasOffer
                                ? selectedCourse.offerBadge || 'عرض الحجز المبكر'
                                : 'رسوم المعسكر'}
                            </span>
                          </span>
                          {hasOffer && savingsAmount > 0 && (
                            <span className={styles.savingsBadge}>
                              وفّر {savingsAmount.toLocaleString()} ج.م ({discountPercent}%)
                            </span>
                          )}
                        </div>

                        <div className={styles.priceDisplayRow}>
                          <div className={styles.priceValueGroup}>
                            <span className={styles.currentPrice}>
                              {displayPrice.toLocaleString()}
                            </span>
                            <span className={styles.currencyUnit}>
                              {selectedCourse?.currency === 'EGP'
                                ? 'جنيه مصري'
                                : selectedCourse?.currency || 'ج.م'}
                            </span>
                          </div>
                          {hasOffer && (
                            <span className={styles.originalPrice}>
                              {originalPrice.toLocaleString()} {selectedCourse?.currency || 'ج.م'}
                            </span>
                          )}
                        </div>

                        <div className={styles.offerPerksStrip}>
                          <span className={styles.offerPerkChip}>
                            <Zap size={12} />
                            <span>تقسيط على دفعتين</span>
                          </span>
                          <span className={styles.offerPerkChip}>
                            <ShieldCheck size={12} />
                            <span>ضمان استرداد 7 أيام</span>
                          </span>
                        </div>
                      </div>

                      {/* Compact Interactive Tabs (Prevents Information Overload) */}
                      <div className={styles.infoTabsWrapper}>
                        <div className={styles.infoTabsBar} role="tablist">
                          <button
                            type="button"
                            role="tab"
                            aria-selected={activeInfoTab === 'offer'}
                            className={`${styles.infoTabBtn} ${activeInfoTab === 'offer' ? styles['infoTabBtn--active'] : ''}`}
                            onClick={() => setActiveInfoTab('offer')}
                          >
                            المزايا والعرض
                          </button>
                          <button
                            type="button"
                            role="tab"
                            aria-selected={activeInfoTab === 'tech'}
                            className={`${styles.infoTabBtn} ${activeInfoTab === 'tech' ? styles['infoTabBtn--active'] : ''}`}
                            onClick={() => setActiveInfoTab('tech')}
                          >
                            التقنيات ({techStack.length})
                          </button>
                          <button
                            type="button"
                            role="tab"
                            aria-selected={activeInfoTab === 'support'}
                            className={`${styles.infoTabBtn} ${activeInfoTab === 'support' ? styles['infoTabBtn--active'] : ''}`}
                            onClick={() => setActiveInfoTab('support')}
                          >
                            استشارة ومشاركة
                          </button>
                        </div>

                        {activeInfoTab === 'offer' && (
                          <div className={styles.infoTabPanel}>
                            <ul className={styles.featureList}>
                              {featuresList.slice(0, 4).map((feat, index) => (
                                <li key={index} className={styles.featureItem}>
                                  <span className={styles.checkDisc}>
                                    <Check size={13} strokeWidth={2.6} />
                                  </span>
                                  <span>{feat}</span>
                                </li>
                              ))}
                            </ul>
                            <div className={styles.guaranteeRow}>
                              <ShieldCheck size={16} className={styles.guaranteeIcon} />
                              <span>
                                {selectedCourse?.guaranteeText ||
                                  'ضمان استرداد كامل المصروفات خلال أول 7 أيام.'}
                              </span>
                            </div>
                          </div>
                        )}

                        {activeInfoTab === 'tech' && (
                          <div className={styles.infoTabPanel}>
                            {techStack.length > 0 && (
                              <div className={styles.stackTags} dir="rtl">
                                {techStack.map((tech, i) => (
                                  <span key={i} className={styles.stackTag} dir="ltr">
                                    {tech}
                                  </span>
                                ))}
                              </div>
                            )}
                            <p className={styles.tabMicroNote}>
                              تطبيق عملي وبناء مشاريع حقيقية تضاف مباشرة إلى GitHub والبورتفوليو الشخصي.
                            </p>
                          </div>
                        )}

                        {activeInfoTab === 'support' && (
                          <div className={styles.infoTabPanel}>
                            <div className={styles.advisorRow}>
                              <span className={styles.advisorNumber}>
                                <PhoneCall size={14} />
                                <span>مستشار القبول:</span>
                                <bdi dir="ltr">+20 101 417 6434</bdi>
                              </span>
                              <a
                                href={whatsappInquiryUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={styles.advisorBtn}
                              >
                                <MessageCircle size={14} />
                                <span>تحدث واتساب</span>
                              </a>
                            </div>

                            <div className={styles.sharePillsRow}>
                              <a
                                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`${styles.sharePill} ${styles['sharePill--whatsapp']}`}
                              >
                                واتساب
                              </a>
                              <a
                                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`${styles.sharePill} ${styles['sharePill--facebook']}`}
                              >
                                فيسبوك
                              </a>
                              <a
                                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`${styles.sharePill} ${styles['sharePill--linkedin']}`}
                              >
                                LinkedIn
                              </a>
                              <button
                                type="button"
                                onClick={handleCopyShareLink}
                                className={`${styles.sharePill} ${styles['sharePill--copy']}`}
                              >
                                {copiedShareUrl ? <Check size={12} /> : <Copy size={12} />}
                                <span>{copiedShareUrl ? 'تم النسخ' : 'نسخ'}</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ===== END COLUMN: Sticky High-Conversion Form ===== */}
              <div className={styles.formColumn}>
                <div id="register-form-card" className={`${styles.formCard} noise-surface`}>
                  <div className={styles.formCardHeader}>
                    <span className={styles.formEyebrow}>استمارة الحجز السريع</span>
                    <h2 className={styles.formCardTitle}>سجّل بياناتك لحجز مقعدك</h2>
                  </div>

                  {!isOpen && (
                    <div className={styles.closedAlert}>
                      التسجيل في هذا المسار مغلق حالياً؛ يمكنك ترك بياناتك للتواصل فور الإتاحة.
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className={styles.formElement}>
                    {/* Full Name */}
                    <div className={styles.inputGroup}>
                      <label htmlFor="reg-fullName" className={styles.label}>
                        <span>الاسم الكامل</span>
                        <span className={styles.requiredStar}>*</span>
                      </label>
                      <input
                        id="reg-fullName"
                        name="fullName"
                        type="text"
                        autoComplete="name"
                        className={`${styles.inputField} ${errors.fullName ? styles['inputField--error'] : ''
                          }`}
                        placeholder="مثال: أحمد محمد علي"
                        value={formData.fullName}
                        onChange={(e) => handleInputChange('fullName', e.target.value)}
                        required
                      />
                      {errors.fullName && <span className={styles.errorText}>{errors.fullName}</span>}
                    </div>

                    {/* Email & Phone Compact Grid */}
                    <div className={styles.formGrid2}>
                      <div className={styles.inputGroup}>
                        <label htmlFor="reg-email" className={styles.label}>
                          <span>البريد الإلكتروني</span>
                          <span className={styles.requiredStar}>*</span>
                        </label>
                        <input
                          id="reg-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          dir="ltr"
                          className={`${styles.inputField} ${errors.email ? styles['inputField--error'] : ''
                            }`}
                          placeholder="name@example.com"
                          value={formData.email}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          required
                        />
                        {errors.email && <span className={styles.errorText}>{errors.email}</span>}
                      </div>

                      <div className={styles.inputGroup}>
                        <label htmlFor="reg-phone" className={styles.label}>
                          <span>رقم الواتساب</span>
                          <span className={styles.requiredStar}>*</span>
                        </label>
                        <input
                          id="reg-phone"
                          name="phone"
                          type="tel"
                          autoComplete="tel"
                          dir="ltr"
                          className={`${styles.inputField} ${errors.phone ? styles['inputField--error'] : ''
                            }`}
                          placeholder="01012345678"
                          value={formData.phone}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                          required
                        />
                        {errors.phone && <span className={styles.errorText}>{errors.phone}</span>}
                      </div>
                    </div>

                    {/* Experience Level */}
                    <div className={styles.inputGroup}>
                      <span className={styles.label}>
                        <span>مستواك الحالي في البرمجة</span>
                        <span className={styles.requiredStar}>*</span>
                      </span>
                      <div className={styles.expOptionsGrid}>
                        {[
                          { id: 'beginner', title: 'مبتدئ', sub: 'من الصفر' },
                          { id: 'some_basics', title: 'أساسيات', sub: 'كود بسيط' },
                          { id: 'intermediate', title: 'متوسط', sub: 'تأهيل عمل' },
                        ].map((lvl) => (
                          <label
                            key={lvl.id}
                            className={`${styles.expRadioLabel} ${formData.experienceLevel === lvl.id
                              ? styles['expRadioLabel--selected']
                              : ''
                              }`}
                          >
                            <input
                              type="radio"
                              name="experienceLevel"
                              className={styles.expRadioInput}
                              value={lvl.id}
                              checked={formData.experienceLevel === lvl.id}
                              onChange={(e) => handleInputChange('experienceLevel', e.target.value)}
                            />
                            <span className={styles.expRadioTitle}>{lvl.title}</span>
                            <span className={styles.expRadioSub}>{lvl.sub}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Optional Age + Goals */}
                    <div className={styles.formGridAgeGoal}>
                      <div className={styles.inputGroup}>
                        <label htmlFor="reg-age" className={styles.label}>
                          <span>العمر (اختياري)</span>
                        </label>
                        <input
                          id="reg-age"
                          name="age"
                          type="number"
                          min="14"
                          max="70"
                          className={`${styles.inputField} ${errors.age ? styles['inputField--error'] : ''
                            }`}
                          placeholder="22"
                          value={formData.age}
                          onChange={(e) => handleInputChange('age', e.target.value)}
                        />
                        {errors.age && <span className={styles.errorText}>{errors.age}</span>}
                      </div>

                      <div className={styles.inputGroup}>
                        <label htmlFor="reg-goals" className={styles.label}>
                          <span>هدفك من المعسكر (اختياري)</span>
                        </label>
                        <input
                          id="reg-goals"
                          name="goals"
                          type="text"
                          className={styles.inputField}
                          placeholder="العمل كمطور Front-End..."
                          value={formData.goals}
                          onChange={(e) => handleInputChange('goals', e.target.value)}
                        />
                      </div>
                    </div>

                    {/* Optional Marketing / Friend Referral Code */}
                    <div className={styles.inputGroup}>
                      <div className={styles.referralLabelRow}>
                        <label htmlFor="reg-referralCode" className={styles.label}>
                          <Gift size={14} className={styles.referralIcon} />
                          <span>كود الدعوة أو المسوّق (اختياري)</span>
                        </label>
                        {urlReferralCode && formData.referralCode === urlReferralCode && (
                          <span className={styles.referralAutoBadge}>تم تطبيقه من الرابط ✓</span>
                        )}
                      </div>
                      <input
                        id="reg-referralCode"
                        name="referralCode"
                        type="text"
                        dir="ltr"
                        maxLength={40}
                        className={`${styles.inputField} ${styles.referralInput} ${
                          errors.referralCode ? styles['inputField--error'] : ''
                        }`}
                        placeholder="مثال: AHMED10 أو DN-FE-26-001"
                        value={formData.referralCode}
                        onChange={(e) =>
                          handleInputChange('referralCode', e.target.value.toUpperCase())
                        }
                      />
                      <span className={styles.referralHint}>
                        لو جاي عن طريق مسوّق أو صديق ليك اكتب الكود بتاعه هنا (يمكن تركه فارغاً).
                      </span>
                      {errors.referralCode && (
                        <span className={styles.errorText}>{errors.referralCode}</span>
                      )}
                    </div>

                    {/* Preferred Payment Method */}
                    <div className={styles.inputGroup}>
                      <span className={styles.label}>طريقة الدفع المفضلة</span>
                      <div className={styles.paymentGrid}>
                        {[
                          { id: 'vodafone_cash', label: 'فودافون كاش / محفظة' },
                          { id: 'instapay', label: 'إنستاباي (InstaPay)' },
                          { id: 'bank_transfer', label: 'تحويل بنكي' },
                          { id: 'installments', label: 'تقسيط على دفعتين' },
                        ].map((m) => (
                          <button
                            type="button"
                            key={m.id}
                            className={`${styles.paymentOption} ${formData.paymentMethod === m.id ? styles['paymentOption--selected'] : ''
                              }`}
                            onClick={() => handleInputChange('paymentMethod', m.id)}
                          >
                            <span className={styles.radioDot} />
                            <span>{m.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Signature Pill Submit Button */}
                    <button
                      type="submit"
                      className={styles.submitPillBtn}
                      disabled={isSubmitting}
                    >
                      <span className={styles.submitLabel}>
                        {isSubmitting ? 'جاري تسجيل المقعد...' : 'تأكيد تسجيل المقعد الآن'}
                      </span>
                      <span className={styles.submitDisc} aria-hidden="true">
                        {isSubmitting ? (
                          <span className={styles.submitBtnSpinner} />
                        ) : (
                          <ArrowUpLeft size={18} strokeWidth={2.4} />
                        )}
                      </span>
                    </button>

                    <div className={styles.privacyFooter}>
                      <Lock size={12} />
                      <span>بياناتك محمية بالكامل ولا يتم مشاركتها مع أي طرف ثالث.</span>
                    </div>
                  </form>
                </div>
              </div>
            </div>

            {/* ===== COLLAPSIBLE CURRICULUM ACCORDION (Clean, Zero Wall-of-Text) ===== */}
            {modules.length > 0 && (
              <section id="curriculum-breakdown" className={styles.curriculumSection}>
                <div className={styles.curriculumSectionHeader}>
                  <span className={styles.curriculumTag}>
                    <Compass size={14} />
                    <span>المنهج التفصيلي</span>
                  </span>
                  <h2 className={styles.curriculumHeading}>
                    مراحل المعسكر ({modules.length} مراحل عملية)
                  </h2>
                  <p className={styles.curriculumSub}>
                    اضغط على أي مرحلة لعرض المواضيع والمشروع العملي الخاص بها.
                  </p>
                </div>

                <div className={styles.modulesAccordion}>
                  {modules.map((mod, idx) => {
                    const modTitleParts = splitBidiTitle(mod.title);
                    const isExpanded = expandedModuleIdx === idx;
                    return (
                      <article
                        key={idx}
                        className={`${styles.accordionCard} ${isExpanded ? styles['accordionCard--open'] : ''} noise-surface`}
                      >
                        <button
                          type="button"
                          className={styles.accordionTrigger}
                          aria-expanded={isExpanded}
                          onClick={() => setExpandedModuleIdx(isExpanded ? -1 : idx)}
                        >
                          <div className={styles.accordionHeadStart}>
                            <span className={styles.modulePhaseBadge}>
                              0{mod.moduleNumber || idx + 1}
                            </span>
                            <div className={styles.accordionTitleGroup}>
                              <h3 className={styles.moduleCardTitle}>
                                <span>{modTitleParts.main}</span>
                                {modTitleParts.paren && (
                                  <>
                                    {' '}
                                    <bdi dir="ltr">{modTitleParts.paren}</bdi>
                                  </>
                                )}
                              </h3>
                              <span className={styles.accordionMetaLine}>
                                <Clock size={12} />
                                <span>{mod.duration}</span>
                                {mod.project && (
                                  <>
                                    <span>•</span>
                                    <FolderGit2 size={12} />
                                    <span>يشمل مشروع عملي</span>
                                  </>
                                )}
                              </span>
                            </div>
                          </div>

                          <ChevronDown
                            size={18}
                            className={`${styles.accordionChevron} ${isExpanded ? styles['accordionChevron--open'] : ''}`}
                          />
                        </button>

                        {isExpanded && (
                          <div className={styles.accordionBody}>
                            {mod.topics && mod.topics.length > 0 && (
                              <ul className={styles.moduleTopicsList}>
                                {mod.topics.map((topic, tIdx) => (
                                  <li key={tIdx} className={styles.moduleTopicItem}>
                                    <span className={styles.topicCheckDisc}>
                                      <Check size={12} strokeWidth={2.6} />
                                    </span>
                                    <span>{topic}</span>
                                  </li>
                                ))}
                              </ul>
                            )}

                            {mod.project && (
                              <div className={styles.moduleProjectBox}>
                                <span className={styles.projectBoxHeader}>
                                  <FolderGit2 size={13} />
                                  <span>مشروع المرحلة:</span>
                                </span>
                                <p className={styles.projectBoxTitle}>{mod.project}</p>
                              </div>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>

                {/* Royal Blue Bottom Conversion Banner */}
                <div className={styles.curriculumBottomBanner}>
                  <div className={styles.bannerOrbGlow} aria-hidden="true" />
                  <div className={styles.ctaTextCol}>
                    <h3 className={styles.ctaHeading}>مستعد لبداية رحلتك العملية؟</h3>
                    <p className={styles.ctaSub}>احجز مقعدك الآن قبل اكتمال العدد.</p>
                  </div>
                  <PillCTA
                    variant="inverted"
                    size="md"
                    onClick={handleScrollToForm}
                    icon={<ArrowUp size={16} strokeWidth={2.4} />}
                  >
                    الرجوع لاستمارة الحجز
                  </PillCTA>
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {/* Cohesive Page Footer with DEVNEST Watermark */}
      <footer className={styles.pageFooter}>
        <div className={styles.footerBar}>
          <p className={styles.footerCopy}>
            جميع الحقوق محفوظة © {new Date().getFullYear()} -{' '}
            <strong dir="ltr">DevNest Academy</strong>
          </p>
          <div className={styles.footerNav}>
            <Link to="/">الصفحة الرئيسية</Link>
            <span>•</span>
            <Link to="/login">بوابة الطلاب</Link>
          </div>
        </div>
        <div className={styles.footerWatermark} aria-hidden="true">
          <span>DEVNEST</span>
        </div>
      </footer>

      {/* Social Share Modal */}
      {isShareModalOpen && (
        <div
          className={styles.shareModalBackdrop}
          onClick={() => setIsShareModalOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className={styles.shareModalCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.shareModalHeader}>
              <h3 className={styles.shareModalTitle}>
                <Share2 size={18} />
                <span>مشاركة صفحة التسجيل</span>
              </h3>
              <button
                type="button"
                className={styles.closeModalBtn}
                onClick={() => setIsShareModalOpen(false)}
                aria-label="إغلاق"
              >
                <X size={18} />
              </button>
            </div>

            <div className={styles.sharePreviewCard}>
              <img src={academyLogo} alt="DevNest Academy" className={styles.sharePreviewLogo} />
              <div className={styles.sharePreviewText}>
                <span className={styles.sharePreviewTitle}>
                  <span>{cardTitleParts.main}</span>
                  {cardTitleParts.paren && (
                    <>
                      {' '}
                      <bdi dir="ltr">{cardTitleParts.paren}</bdi>
                    </>
                  )}
                </span>
                <span className={styles.sharePreviewSub}>
                  {selectedCourse?.cohortName || 'دفعة 2026'} •{' '}
                  {hasOffer ? `${displayPrice} ج.م بدلاً من ${originalPrice} ج.م` : `${displayPrice} ج.م`}
                </span>
              </div>
            </div>

            <div className={styles.shareChannelsGrid}>
              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.shareChannelBtn} ${styles['shareChannelBtn--whatsapp']}`}
              >
                <MessageCircle size={18} />
                <span>مشاركة عبر واتساب</span>
              </a>

              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.shareChannelBtn} ${styles['shareChannelBtn--facebook']}`}
              >
                <Globe size={18} />
                <span>نشر على فيسبوك</span>
              </a>

              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.shareChannelBtn} ${styles['shareChannelBtn--linkedin']}`}
              >
                <ExternalLink size={18} />
                <span>LinkedIn</span>
              </a>

              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareTitle)}&url=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.shareChannelBtn} ${styles['shareChannelBtn--x']}`}
              >
                <Send size={18} />
                <span>تغريد على X</span>
              </a>
            </div>

            <div className={styles.copyBox}>
              <input
                type="text"
                readOnly
                value={shareUrl}
                className={styles.copyInput}
                onClick={(e) => e.target.select()}
              />
              <button
                type="button"
                className={styles.copyActionBtn}
                onClick={handleCopyShareLink}
              >
                {copiedShareUrl ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedShareUrl ? 'تم النسخ!' : 'نسخ الرابط'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
