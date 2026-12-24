import type { ElementType, ReactNode, CSSProperties } from 'react';

interface Props {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  href?: string;
  to?: string;
  padding?: string | number;
  onClick?: () => void;
}

/**
 * Frosted-glass card for use on dark/navy sections.
 * Renders as <div> by default; pass `as="a"` for a link card.
 */
export function GlassCard({ children, as: Tag = 'div', className = '', style, padding = 28, ...rest }: Props) {
  return (
    <Tag
      className={`glass-card ${className}`}
      style={{ padding, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
