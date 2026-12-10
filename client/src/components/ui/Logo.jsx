import academyLogo from '@/assets/logoo.png';
import styles from './Logo.module.css';

/**
 * DevNest Academy Official Brand Logo Component.
 * Uses official academy logo from assets/logoo.png.
 * Supports horizontal lockup (with text) or icon-only mode,
 * and scales down automatically on compact mobile screens.
 */
export default function Logo({ size = 'md', showText = true, className = '', alt = 'DevNest Academy' }) {
  const sizeKey = ['sm', 'md', 'lg'].includes(size) ? size : 'md';

  return (
    <div className={`${styles.logo} ${styles[`logo--${sizeKey}`]} ${className}`}>
      <img src={academyLogo} alt={alt} className={styles.icon} />

      {showText && (
        <div className={styles.textGroup}>
          <span className={styles.brandTitle}>DevNest</span>
          <span className={styles.brandSub}>ACADEMY</span>
        </div>
      )}
    </div>
  );
}
