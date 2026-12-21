import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import styles from './Button.module.css';

type Variant = 'honey' | 'line';

type ButtonProps =
  | ({ href: string; variant?: Variant } & Omit<ComponentProps<typeof Link>, 'href'>)
  | ({ href?: undefined; variant?: Variant } & ComponentProps<'button'>);

/** Honey (default) or line button. Renders a Link when given href. */
export function Button({ variant = 'honey', className, ...props }: ButtonProps) {
  const classes = [styles.btn, variant === 'line' && styles.line, className].filter(Boolean).join(' ');
  if (props.href !== undefined) return <Link {...props} className={classes} />;
  const { type = 'button', ...rest } = props;
  return <button type={type} {...rest} className={classes} />;
}

type ButtonGroupProps = { center?: boolean; children: ReactNode };

export function ButtonGroup({ center = false, children }: ButtonGroupProps) {
  return <div className={`${styles.group}${center ? ` ${styles.center}` : ''}`}>{children}</div>;
}
