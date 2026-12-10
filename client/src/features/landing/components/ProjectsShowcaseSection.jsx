import { ShoppingBag, Bot, BarChart3, CheckSquare, ArrowUpLeft, Layers } from 'lucide-react';
import { Badge } from '@/components/ui';
import { useScrollReveal } from '@/lib/useMotion';
import { splitBidiTitle } from '@/lib/helpers';
import styles from './ProjectsShowcaseSection.module.css';

/**
 * Sticky-Stacking Student Projects Showcase - Concise Visual-First Cards
 */
export default function ProjectsShowcaseSection() {
  const [sectionRef, isVisible] = useScrollReveal({
    threshold: 0.02,
    rootMargin: '0px 0px -20px 0px',
  });

  const projects = [
    {
      indexLabel: '01 / 04',
      title: 'منصة تجارة إلكترونية (DevNest Store)',
      tag: 'تطوير الويب',
      description: 'متجر إلكتروني متكامل بسلة مشتريات فورية وبوابة دفع ولوحة تحكم.',
      tech: ['React 19', 'Node.js', 'MongoDB'],
      icon: <ShoppingBag size={22} />,
      mockupTitle: 'Storefront + Checkout',
      mockupLines: ['Cart & Filters', 'Role Auth', 'Orders Panel'],
      accent: 'blue',
    },
    {
      indexLabel: '02 / 04',
      title: 'وكيل ذكاء اصطناعي (RAG AI Agent)',
      tag: 'الذكاء الاصطناعي',
      description: 'مساعد ذكي يجيب من المستندات وقواعد المعرفة عبر نماذج الـ LLMs.',
      tech: ['Python', 'LangChain', 'FastAPI'],
      icon: <Bot size={22} />,
      mockupTitle: 'Vector RAG Pipeline',
      mockupLines: ['PDF Chunking', 'Vector Search', 'Streaming UI'],
      accent: 'violet',
    },
    {
      indexLabel: '03 / 04',
      title: 'لوحة ذكاء أعمال تفاعلية (BI Suite)',
      tag: 'تحليل البيانات',
      description: 'تحليل بيانات المبيعات واستخراج مؤشرات الأداء في لوحات فورية.',
      tech: ['SQL', 'Python Pandas', 'Power BI'],
      icon: <BarChart3 size={22} />,
      mockupTitle: 'Analytics Engine',
      mockupLines: ['Retention KPIs', 'Revenue Charts', 'SQL ETL'],
      accent: 'cyan',
    },
    {
      indexLabel: '04 / 04',
      title: 'إطار اختبار آلي متكامل (QA Automation)',
      tag: 'اختبار البرمجيات',
      description: 'جناح اختبار E2E وفحص تلقائي لاستقرار الـ APIs مع الـ CI/CD.',
      tech: ['Cypress', 'Playwright', 'Postman'],
      icon: <CheckSquare size={22} />,
      mockupTitle: 'E2E Test Runner',
      mockupLines: ['Regression Suite', 'API Validation', 'CI Gate'],
      accent: 'emerald',
    },
  ];

  return (
    <section id="projects" ref={sectionRef} className={styles.section}>
      <div className={styles.container}>
        {/* Minimal Header */}
        <div
          className={`${styles.header} revealTarget`}
          data-visible={isVisible}
          style={{ '--stagger': 0 }}
        >
          <span className={styles.tagline}>مشاريع التخرج</span>
          <h2 className={styles.title}>مشاريع حقيقية ترفع سيرتك الذاتية</h2>
        </div>

        {/* Sticky Stacking Cards */}
        <div className={styles.stackContainer}>
          {projects.map((proj, idx) => {
            const { main, paren } = splitBidiTitle(proj.title);
            return (
              <article
                key={proj.indexLabel}
                className={`${styles.stackCard} revealTarget noise-surface`}
                data-visible={isVisible}
                style={{ '--stack-index': idx, '--stagger': idx + 1 }}
              >
                <span className={styles.cardWatermark} aria-hidden="true">
                  DEVNEST
                </span>

                <div className={styles.contentCol}>
                  <div className={styles.topMetaRow}>
                    <span className={styles.indexCounter} dir="ltr">
                      {proj.indexLabel}
                    </span>
                    <Badge variant="info">{proj.tag}</Badge>
                  </div>

                  <h3 className={styles.projTitle}>
                    <span>{main}</span>
                    {paren && (
                      <>
                        {' '}
                        <bdi dir="ltr">{paren}</bdi>
                      </>
                    )}
                  </h3>
                  <p className={styles.projDesc}>{proj.description}</p>

                  <div className={styles.techStack} dir="rtl">
                    {proj.tech.map((t) => (
                      <span key={t} className={styles.techBadge} dir="ltr">
                        {t}
                      </span>
                    ))}
                  </div>

                  <a href="#roadmap" className={styles.inlineLink}>
                    <span>خطة البناء في المنهج</span>
                    <ArrowUpLeft size={15} />
                  </a>
                </div>

                {/* Visual Collage */}
                <div className={styles.visualCol}>
                  <div className={`${styles.collageBack} ${styles[`collageBack--${proj.accent}`]}`}>
                    <div className={styles.collageHeader} dir="ltr">
                      <Layers size={14} />
                      <span>Architecture</span>
                    </div>
                    <div className={styles.collageLines}>
                      <span className={styles.skelWide} />
                      <span className={styles.skelMid} />
                    </div>
                  </div>

                  <div className={styles.collageFront}>
                    <div className={styles.frontIconRow}>
                      <span
                        className={`${styles.frontIconBox} ${styles[`frontIconBox--${proj.accent}`]}`}
                      >
                        {proj.icon}
                      </span>
                      <strong className={styles.frontTitle} dir="ltr">
                        {proj.mockupTitle}
                      </strong>
                    </div>
                    <ul className={styles.checklistPreview} dir="ltr">
                      {proj.mockupLines.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
