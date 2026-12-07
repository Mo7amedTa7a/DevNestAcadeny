import { ArrowUpLeft } from 'lucide-react';
import styles from './PillCTA.module.css';

/**
 * Signature Route-inspired rounded-full Pill CTA with circular inner arrow disc.
 * Supports primary (filled royal-to-electric), outline, and inverted (white on blue) variants.
 */
export default function PillCTA({
  children,
  variant = 'primary', // 'primary' | 'outline' | 'inverted'
  size = 'md', // 'sm' | 'md' | 'lg'
  icon,
  href,
  onClick,
  type = 'button',
  className = '',
  disabled = false,
  ...rest
}) {
  const classes = [
    styles.pill,
    styles[`pill--${variant}`],
    styles[`pill--${size}`],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      <span className={styles.label}>{children}</span>
      <span className={styles.disc} aria-hidden="true">
        {icon || <ArrowUpLeft size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16} strokeWidth={2.4} />}
      </span>
    </>
  );

  if (href) {
    return (
      <a href={href} className={classes} onClick={onClick} {...rest}>
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      onClick={onClick}
      disabled={disabled}
      {...rest}
    >
      {content}
    </button>
  );
}
