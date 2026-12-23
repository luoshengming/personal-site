import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Props = {
  children: ReactNode;
  variant?: 'default' | 'outline';
  className?: string;
};

export function Badge({ children, variant = 'default', className }: Readonly<Props>) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center gap-1.5 rounded-full px-2 font-mono text-[0.62rem] uppercase tracking-[0.14em]',
        variant === 'default'
          ? 'bg-primary/10 text-primary'
          : 'border border-border text-muted-foreground',
        className,
      )}
    >
      {children}
    </span>
  );
}

type ButtonProps = {
  children: ReactNode;
  href: string;
  variant?: 'primary' | 'outline';
  external?: boolean;
  className?: string;
};

export function Button({
  children,
  href,
  variant = 'primary',
  external = false,
  className,
}: Readonly<ButtonProps>) {
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      className={cn(
        'inline-flex h-8 items-center justify-center gap-2 rounded-sm px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 pointer-coarse:min-h-11',
        variant === 'primary'
          ? 'bg-primary text-primary-foreground hover:bg-primary/90'
          : 'border border-control-border bg-background/60 text-foreground hover:bg-muted',
        className,
      )}
    >
      {children}
    </a>
  );
}
