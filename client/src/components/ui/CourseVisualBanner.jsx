import {
  Sparkles,
  Database,
  Globe,
  GitBranch,
  Cpu,
  ShieldCheck,
  BarChart3,
  TrendingUp,
  CheckCircle2,
  Lock,
  Container,
  Zap,
  MessageSquareCode,
  Atom,
  Leaf,
  Code2,
} from 'lucide-react';
import { Badge } from '@/components/ui';
import frontendArt from '@/assets/tracks/frontend.png';
import backendArt from '@/assets/tracks/backend.png';
import fullstackArt from '@/assets/tracks/fullstack.png';
import aiMlArt from '@/assets/tracks/ai-ml.png';
import dataArt from '@/assets/tracks/data-analysis.png';
import qaArt from '@/assets/tracks/qa-testing.png';
import styles from './CourseVisualBanner.module.css';

const renderBadgeContent = (tile) => {
  switch (tile.icon) {
    case 'atom':
      return <Atom size={15} strokeWidth={2.2} />;
    case 'code':
      return <Code2 size={15} strokeWidth={2.2} />;
    case 'globe':
      return <Globe size={15} strokeWidth={2.2} />;
    case 'git':
      return <GitBranch size={15} strokeWidth={2.2} />;
    case 'zap':
      return <Zap size={15} strokeWidth={2.2} />;
    case 'leaf':
      return <Leaf size={15} strokeWidth={2.2} />;
    case 'db':
      return <Database size={15} strokeWidth={2.2} />;
    case 'lock':
      return <Lock size={15} strokeWidth={2.2} />;
    case 'docker':
      return <Container size={15} strokeWidth={2.2} />;
    case 'cpu':
      return <Cpu size={15} strokeWidth={2.2} />;
    case 'nlp':
      return <MessageSquareCode size={15} strokeWidth={2.2} />;
    case 'chart':
      return <BarChart3 size={15} strokeWidth={2.2} />;
    case 'trend':
      return <TrendingUp size={15} strokeWidth={2.2} />;
    case 'check':
      return <CheckCircle2 size={15} strokeWidth={2.2} />;
    case 'shield':
      return <ShieldCheck size={15} strokeWidth={2.2} />;
    default:
      return <span className={styles.tileMonoText}>{tile.code}</span>;
  }
};

const TRACK_VISUAL_CONFIG = {
  'frontend-development': {
    heading: 'Front-End',
    subHeading: 'Bootcamp',
    artwork: frontendArt,
    artworkAlt: 'Front-End 3D Browser and React Illustration',
    themeTone: 'royal',
    tiles: [
      { label: 'HTML5', code: 'H5', bg: 'rgba(227, 79, 38, 0.14)', color: '#E34F26' },
      { label: 'CSS3', code: 'C3', bg: 'rgba(21, 114, 182, 0.14)', color: '#1572B6' },
      { label: 'Bootstrap 5', code: 'B5', bg: 'rgba(121, 82, 179, 0.15)', color: '#7952B3' },
      { label: 'JavaScript ES6+', code: 'JS', bg: 'rgba(245, 158, 11, 0.2)', color: '#B45309' },
      { label: 'React', icon: 'atom', bg: 'rgba(0, 194, 255, 0.16)', color: '#0284C7' },
      { label: 'REST APIs', icon: 'globe', bg: 'rgba(0, 119, 215, 0.15)', color: '#0077D7' },
      { label: 'Vite', icon: 'zap', bg: 'rgba(99, 102, 241, 0.16)', color: '#4F46E5' },
      { label: 'Git & GitHub', icon: 'git', bg: 'rgba(240, 80, 50, 0.14)', color: '#DC2626' },
    ],
  },
  'backend-development': {
    heading: 'Back-End',
    subHeading: 'Track',
    artwork: backendArt,
    artworkAlt: 'Back-End 3D Server Cluster and Database Illustration',
    themeTone: 'emerald',
    tiles: [
      { label: 'Node.js', code: 'NJ', bg: 'rgba(16, 185, 129, 0.16)', color: '#059669' },
      { label: 'Express.js', code: 'EX', bg: 'rgba(51, 65, 85, 0.14)', color: '#334155' },
      { label: 'MongoDB', icon: 'leaf', bg: 'rgba(16, 185, 129, 0.16)', color: '#10B981' },
      { label: 'PostgreSQL', icon: 'db', bg: 'rgba(51, 103, 145, 0.16)', color: '#2563EB' },
      { label: 'JWT & Security', icon: 'lock', bg: 'rgba(217, 119, 6, 0.16)', color: '#D97706' },
      { label: 'REST APIs', icon: 'globe', bg: 'rgba(0, 119, 215, 0.15)', color: '#0077D7' },
      { label: 'Redis', code: 'RD', bg: 'rgba(220, 38, 38, 0.14)', color: '#DC2626' },
      { label: 'Docker', icon: 'docker', bg: 'rgba(36, 150, 237, 0.16)', color: '#0284C7' },
    ],
  },
  'fullstack-development': {
    heading: 'Full-Stack',
    subHeading: 'MERN Track',
    artwork: fullstackArt,
    artworkAlt: 'Full-Stack 3D Architecture Illustration',
    themeTone: 'indigo',
    tiles: [
      { label: 'HTML5 & CSS3', icon: 'code', bg: 'rgba(227, 79, 38, 0.14)', color: '#EA580C' },
      { label: 'Bootstrap 5', code: 'B5', bg: 'rgba(121, 82, 179, 0.15)', color: '#7952B3' },
      { label: 'JavaScript', code: 'JS', bg: 'rgba(245, 158, 11, 0.2)', color: '#B45309' },
      { label: 'React', icon: 'atom', bg: 'rgba(0, 194, 255, 0.16)', color: '#0284C7' },
      { label: 'Node.js', code: 'NJ', bg: 'rgba(16, 185, 129, 0.16)', color: '#059669' },
      { label: 'Express', code: 'EX', bg: 'rgba(51, 65, 85, 0.14)', color: '#334155' },
      { label: 'MongoDB', icon: 'leaf', bg: 'rgba(16, 185, 129, 0.16)', color: '#10B981' },
      { label: 'CI / CD', icon: 'git', bg: 'rgba(0, 71, 171, 0.15)', color: '#0047AB' },
    ],
  },
  'ai-machine-learning': {
    heading: 'AI & Machine',
    subHeading: 'Learning',
    artwork: aiMlArt,
    artworkAlt: 'AI & Machine Learning 3D Neural Processor Brain Illustration',
    themeTone: 'violet',
    tiles: [
      { label: 'Python', code: 'PY', bg: 'rgba(55, 118, 171, 0.16)', color: '#1D4ED8' },
      { label: 'NumPy', code: 'NP', bg: 'rgba(14, 165, 233, 0.15)', color: '#0284C7' },
      { label: 'Scikit-Learn', code: 'ML', bg: 'rgba(247, 147, 30, 0.17)', color: '#D97706' },
      { label: 'PyTorch', code: 'PT', bg: 'rgba(238, 76, 44, 0.16)', color: '#DC2626' },
      { label: 'Deep Learning', icon: 'cpu', bg: 'rgba(124, 58, 237, 0.16)', color: '#7C3AED' },
      { label: 'NLP', icon: 'nlp', bg: 'rgba(0, 194, 255, 0.16)', color: '#0284C7' },
      { label: 'LLMs & RAG', code: 'AI', bg: 'rgba(0, 71, 171, 0.16)', color: '#0047AB' },
      { label: 'FastAPI', icon: 'zap', bg: 'rgba(16, 185, 129, 0.16)', color: '#059669' },
    ],
  },
  'data-analysis': {
    heading: 'Data Analysis',
    subHeading: '& BI Track',
    artwork: dataArt,
    artworkAlt: 'Data Analysis 3D Dashboard Charts Illustration',
    themeTone: 'cyan',
    tiles: [
      { label: 'Excel', code: 'XL', bg: 'rgba(33, 115, 70, 0.16)', color: '#15803D' },
      { label: 'SQL', icon: 'db', bg: 'rgba(2, 132, 199, 0.16)', color: '#0284C7' },
      { label: 'Python', code: 'PY', bg: 'rgba(55, 118, 171, 0.16)', color: '#1D4ED8' },
      { label: 'Pandas', code: 'PD', bg: 'rgba(99, 102, 241, 0.16)', color: '#4338CA' },
      { label: 'Power BI', icon: 'chart', bg: 'rgba(245, 158, 11, 0.18)', color: '#D97706' },
      { label: 'Tableau', code: 'TB', bg: 'rgba(233, 118, 39, 0.16)', color: '#EA580C' },
      { label: 'ETL Pipelines', icon: 'zap', bg: 'rgba(0, 119, 215, 0.15)', color: '#0077D7' },
      { label: 'Statistics', icon: 'trend', bg: 'rgba(13, 148, 136, 0.16)', color: '#0D9488' },
    ],
  },
  'software-testing-qa': {
    heading: 'Software Testing',
    subHeading: '& QA Track',
    artwork: qaArt,
    artworkAlt: 'Software Testing & QA Automation 3D Illustration',
    themeTone: 'emerald',
    tiles: [
      { label: 'Manual QA', icon: 'check', bg: 'rgba(16, 185, 129, 0.16)', color: '#059669' },
      { label: 'Jira', code: 'JR', bg: 'rgba(0, 82, 204, 0.15)', color: '#0052CC' },
      { label: 'Postman', code: 'PM', bg: 'rgba(255, 108, 55, 0.16)', color: '#EA580C' },
      { label: 'API Testing', icon: 'globe', bg: 'rgba(0, 119, 215, 0.15)', color: '#0284C7' },
      { label: 'JavaScript', code: 'JS', bg: 'rgba(245, 158, 11, 0.2)', color: '#B45309' },
      { label: 'Cypress', code: 'CY', bg: 'rgba(51, 65, 85, 0.15)', color: '#334155' },
      { label: 'Playwright', code: 'PW', bg: 'rgba(46, 173, 51, 0.16)', color: '#16A34A' },
      { label: 'CI Quality', icon: 'shield', bg: 'rgba(0, 71, 171, 0.15)', color: '#0047AB' },
    ],
  },
};

/**
 * Reusable Route-Inspired Course Visual Banner featuring a frosted pastel/cosmic mesh,
 * English track heading, mini tech icon grid, and 3D transparent artwork.
 */
export default function CourseVisualBanner({
  slug = 'frontend-development',
  isOpen = false,
  variant = 'card',
  trackLabel,
  className = '',
  children,
}) {
  const cfg = TRACK_VISUAL_CONFIG[slug] || TRACK_VISUAL_CONFIG['frontend-development'];

  return (
    <div
      className={`${styles.banner} ${styles[`banner--${variant}`]} ${
        isOpen ? styles['banner--open'] : ''
      } ${styles[`tone--${cfg.themeTone}`]} ${className}`}
    >
      {/* Frosted Mesh & Faint Background Silhouettes */}
      <div className={styles.meshLayer} aria-hidden="true">
        <span className={styles.orbPrimary} />
        <span className={styles.orbSecondary} />
        <div className={styles.ghostIcons} aria-hidden="true">
          {cfg.tiles.slice(0, 6).map((tile, idx) => (
            <span key={idx} className={styles.ghostTile}>
              {renderBadgeContent(tile)}
            </span>
          ))}
        </div>
        <div className={styles.frostedVeil} />
      </div>

      {/* Top Corner Metadata Row */}
      <div className={styles.topRow}>
        <span className={styles.trackCodePill} dir="ltr">
          {trackLabel || `${cfg.heading.toUpperCase()} TRACK`}
        </span>
        {isOpen ? (
          <Badge variant="success" size="sm" className={styles.statusPill}>
            <Sparkles size={11} style={{ marginLeft: 4 }} />
            <span>{variant === 'detail' ? 'التسجيل مفتوح' : 'مفتوح الآن'}</span>
          </Badge>
        ) : (
          <Badge variant="warning" size="sm" className={styles.statusPill}>
            <span>{variant === 'detail' ? 'يبدأ قريباً' : 'قريباً'}</span>
          </Badge>
        )}
      </div>

      {/* Main Route-Style Split: Typography + Mini Icon Grid (Left) & 3D Artwork (Right) */}
      <div className={styles.visualStage} dir="ltr">
        <div className={styles.copyAndGridCol}>
          <div className={styles.visualTitleWrap}>
            <span className={styles.visualTitleMain}>{cfg.heading}</span>
            <span className={styles.visualTitleAccent}>{cfg.subHeading}</span>
          </div>

          <div className={styles.miniIconsGrid} aria-label="التقنيات المشمولة">
            {cfg.tiles.map((tile) => (
              <div
                key={tile.label}
                className={styles.miniIconTile}
                title={tile.label}
                style={{ '--tile-bg': tile.bg, '--tile-color': tile.color }}
              >
                <span className={styles.miniIconInner}>{renderBadgeContent(tile)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.artworkCol}>
          <img
            src={cfg.artwork}
            alt={cfg.artworkAlt}
            className={styles.artworkImg}
            loading={variant === 'detail' ? 'eager' : 'lazy'}
          />
        </div>
      </div>

      {children && <div className={styles.extraFooter}>{children}</div>}
    </div>
  );
}
