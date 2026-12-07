import { useState } from 'react';
import { Plus, MessageCircle } from 'lucide-react';
import { PillCTA } from '@/components/ui';
import { useScrollReveal } from '@/lib/useMotion';
import styles from './FAQSection.module.css';

/**
 * FAQ list used for both UI rendering and FAQPage JSON-LD structured data.
 */
export const faqsData = [
  {
    question: 'هل المعسكرات مناسبة للمبتدئين بدون خلفية برمجية سابقة؟',
    answer:
      'نعم تماماً. نبدأ من الصفر في كل مسار (تطوير الويب، الذكاء الاصطناعي، تحليل البيانات، وضمان الجودة)، ونتدرج معك خطوة بخطوة بالتدريب العملي حتى الوصول للاحتراف.',
  },
  {
    question: 'كيف تتم مراجعة الكود البرمجي (Code Reviews) والواجبات؟',
    answer:
      'بعد كل مهمة برمجية ترفع كودك عبر GitHub؛ يقوم المدرب بمراجعة الكود سطر بسطر ووضع تقييم تفصيلي مع ملاحظات واضحة لتحسين معمارية الكود ونظافته.',
  },
  {
    question: 'ماذا لو فاتتني إحدى المحاضرات المباشرة؟',
    answer:
      'جميع المحاضرات تُسجل بدقة عالية وتتاح مباشرة على لوحة تحكم الطالب (Student Dashboard) بمشغل فيديو محمي لتتمكن من مراجعتها في أي وقت.',
  },
  {
    question: 'ما هي مواعيد المحاضرات والمدة الزمنية للمعسكرات؟',
    answer:
      'تتراوح المعسكرات بين 12 إلى 16 أسبوعاً بمعدل 3 محاضرات أسبوعياً في الفترة المسائية، لتناسب الطلاب والموظفين على حد سواء.',
  },
  {
    question: 'ما هي طرق الدفع المتاحة وهل يوجد تقسيط؟',
    answer:
      'نوفر الدفع عبر فودافون كاش، إنستاباي، والتحويلات البنكية المباشرة، مع إمكانية التقسيط الميسر على دفعتين لتسهيل الانضمام.',
  },
  {
    question: 'هل أحصل على شهادة إتمام معتمدة بعد التخرج؟',
    answer:
      'نعم، يحصل كل طالب أتم متطلبات المعسكر وسلم مشاريعه بنجاح على شهادة إتمام معتمدة بكود تحقق رقمي فريد ورابط جاهز للإضافة على LinkedIn.',
  },
];

/**
 * Sticky-Split FAQ Accordion modeled directly after Route (#faq):
 * - Sticky header column on desktop with CTA pill
 * - Smooth animated height reveal & rotating circular +/x disc
 */
export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState(0);
  const [sectionRef, isVisible] = useScrollReveal({ threshold: 0.1 });

  const toggle = (idx) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section id="faq" ref={sectionRef} className={styles.section}>
      <div className={styles.container}>
        <div className={styles.splitGrid}>
          {/* Sticky Header Column */}
          <div
            className={`${styles.stickyCol} revealTarget`}
            data-visible={isVisible}
            style={{ '--stagger': 0 }}
          >
            <span className={styles.tagline}>الأسئلة الشائعة</span>
            <h2 className={styles.title}>لسه عندك سؤال؟</h2>
            <p className={styles.subtitle}>
              أوضح الإجابات حول نظام التدريب، المراجعات، والدفع.
            </p>
            <PillCTA
              variant="outline"
              size="md"
              href="https://wa.me/201014176434"
              target="_blank"
              rel="noopener noreferrer"
              icon={<MessageCircle size={16} />}
            >
              تواصل مع فريق القبول
            </PillCTA>
          </div>

          {/* Accordion Rows Column */}
          <div className={styles.accordion}>
            {faqsData.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={idx}
                  data-visible={isVisible}
                  style={{ '--stagger': idx + 1 }}
                  className={`${styles.faqItem} ${isOpen ? styles['faqItem--open'] : ''} revealTarget`}
                >
                  <button
                    type="button"
                    className={styles.questionBtn}
                    onClick={() => toggle(idx)}
                    aria-expanded={isOpen}
                  >
                    <span className={styles.questionText}>{faq.question}</span>
                    <span className={styles.iconDisc} aria-hidden="true">
                      <Plus size={16} strokeWidth={2.5} />
                    </span>
                  </button>

                  <div className={styles.answerCollapse} data-open={isOpen}>
                    <div className={styles.answerInner}>
                      <p className={styles.answerText}>{faq.answer}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
