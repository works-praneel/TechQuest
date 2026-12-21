import React from 'react';
import { Progress as RadixProgress } from '@radix-ui/react-progress';
import { cn } from '@techquest/shared';

export const Progress = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<'div'> & { asChild?: boolean; value?: number }
>((props, ref) => {
  const { asChild, children, className, value, ...rest } = props;
  if (asChild) {
    return (
      <RadixProgress ref={ref} value={value} className={cn('h-2', className)} {...rest}>
        {children}
      </RadixProgress>
    );
  }
  return (
    <RadixProgress
      ref={ref}
      value={value}
      className={cn(
        'h-2 rounded-full bg-muted/50',
        'data-[value]:bg-primary',
        'data-[value>0]:bg-primary',
        className
      )}
      {...rest}
    >
      {children}
    </RadixProgress>
  );
});

Progress.displayName = 'Progress';