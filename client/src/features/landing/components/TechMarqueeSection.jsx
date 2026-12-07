import {
  Code2,
  Cpu,
  Database,
  Globe,
  Layers,
  Terminal,
  GitBranch,
  ShieldCheck,
  Zap,
  BarChart3,
  CheckSquare,
  Server,
} from 'lucide-react';
import { useScrollReveal } from '@/lib/useMotion';
import styles from './TechMarqueeSection.module.css';

const TOP_ROW_ITEMS = [
  { name: 'HTML5 Semantic', tag: 'Web Core', icon: <Code2 size={18} />, accent: '#E34F26' },
  { name: 'Modern CSS3', tag: 'Grid & Flex', icon: <Layers size={18} />, accent: '#1572B6' },
  { name: 'Bootstrap 5', tag: 'UI Systems', icon: <Globe size={18} />, accent: '#7952B3' },
  { name: 'JavaScript ES6+', tag: 'Core Logic', icon: <Zap size={18} />, accent: '#D97706' },
  { name: 'React 19', tag: 'SPA Architecture', icon: <Cpu size={18} />, accent: '#0077D7' },
  { name: 'Git & GitHub', tag: 'PR Workflows', icon: <GitBranch size={18} />, accent: '#0F172A' },
  { name: 'REST APIs', tag: 'Integration', icon: <Terminal size={18} />, accent: '#0047AB' },
  { name: 'Clean Code', tag: 'Best Practices', icon: <ShieldCheck size={18} />, accent: '#10B981' },
];

const BOTTOM_ROW_ITEMS = [
  { name: 'Node.js', tag: 'Back-End Runtime', icon: <Server size={18} />, accent: '#16A34A' },
  { name: 'Express.js', tag: 'API Routing', icon: <Terminal size={18} />, accent: '#0047AB' },
  { name: 'MongoDB', tag: 'NoSQL Atlas', icon: <Database size={18} />, accent: '#10B981' },
  { name: 'PostgreSQL', tag: 'Relational SQL', icon: <Database size={18} />, accent: '#0077D7' },
  { name: 'Python & AI', tag: 'ML & LLMs', icon: <Cpu size={18} />, accent: '#7C3AED' },
  { name: 'Power BI', tag: 'Data Analytics', icon: <BarChart3 size={18} />, accent: '#D97706' },
  { name: 'Cypress & Playwright', tag: 'QA Automation', icon: <CheckSquare size={18} />, accent: '#0D9488' },
  { name: 'Docker & CI/CD', tag: 'Deployment', icon: <Layers size={18} />, accent: '#0284C7' },
];

/**
 * Opposing Dual-Row Tech & Engineering Stack Marquee
 * Directly modeled after Route's dual-row edge-masked infinite ticker.
 */
export default function TechMarqueeSection() {
  const [sectionRef, isVisible] = useScrollReveal({ threshold: 0.1 });

  return (
    <section
      ref={sectionRef}
      className={`${styles.section} revealTarget`}
      data-visible={isVisible}
      aria-label="التقنيات والأدوات المعتمدة في الأكاديمية"
    >
      <div className={styles.header}>
        <span className={styles.eyebrow}>أدوات وتقنيات سوق العمل</span>
      </div>

      {/* Edge-Masked Marquee Viewport (forced LTR for predictable directional flow) */}
      <div className={styles.marqueeViewport} dir="ltr">
        {/* Top Row: Scrolls Left */}
        <div className={`${styles.marqueeTrack} ${styles['marqueeTrack--left']}`}>
          {[...TOP_ROW_ITEMS, ...TOP_ROW_ITEMS].map((item, idx) => (
            <div
              key={`top-${idx}`}
              className={styles.tile}
              style={{ '--tile-accent': item.accent }}
            >
              <span className={styles.tileIcon}>{item.icon}</span>
              <div className={styles.tileMeta}>
                <strong className={styles.tileName}>{item.name}</strong>
                <span className={styles.tileTag}>{item.tag}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Row: Scrolls Right */}
        <div className={`${styles.marqueeTrack} ${styles['marqueeTrack--right']}`}>
          {[...BOTTOM_ROW_ITEMS, ...BOTTOM_ROW_ITEMS].map((item, idx) => (
            <div
              key={`bot-${idx}`}
              className={styles.tile}
              style={{ '--tile-accent': item.accent }}
            >
              <span className={styles.tileIcon}>{item.icon}</span>
              <div className={styles.tileMeta}>
                <strong className={styles.tileName}>{item.name}</strong>
                <span className={styles.tileTag}>{item.tag}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
