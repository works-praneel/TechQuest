import React from 'react';
import { Select as RadixSelect, SelectTrigger, SelectValue, SelectContent } from '@radix-ui/react-select';
import { cn } from '@techquest/shared';

export const Select = React.forwardRef<HTMLSelectElement, Omit<React.ComponentProps<'select'>, 'dir' | 'value' | 'defaultValue'> & { asChild?: boolean }>(
  (props, _ref) => {
    const { asChild, children, className, ...rest } = props;
    if (asChild) {
      return <RadixSelect {...rest}>{children}</RadixSelect>;
    }
    return (
      <RadixSelect {...rest}>
        <SelectTrigger>
          <SelectValue />
          <SelectContent
            className={cn(
              'w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
              className
            )}
          >
            {children}
          </SelectContent>
        </SelectTrigger>
      </RadixSelect>
    );
  }
);

Select.displayName = 'Select';