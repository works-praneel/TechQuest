import React from 'react';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel } from '@radix-ui/react-dropdown-menu';
import { cn } from '@techquest/shared';

export const Dropdown = React.forwardRef<
  HTMLDivElement,
  Omit<React.ComponentPropsWithoutRef<'div'>, 'dir'> & {
    asChild?: boolean;
    items?: { id?: string; label: string; onSelect?: () => void }[];
    separator?: boolean;
  }
>((props, _ref) => {
  const { asChild, children, items, separator, className, ...rest } = props;
  if (asChild) {
    return <DropdownMenu {...rest}>{children}</DropdownMenu>;
  }
  return (
    <DropdownMenu {...rest}>
      <DropdownMenuTrigger className="flex items-center gap-2">{children}</DropdownMenuTrigger>
      <DropdownMenuContent
        className={cn(
          'inline-block w-40 rounded-md border border-slate-700 bg-white p-1 shadow-lg outline-none',
          className
        )}
      >
        <DropdownMenuLabel className="px-2 py-1 text-sm text-slate-500 dark:text-slate-400">
          Actions
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {items?.map((item, index) => (
          <DropdownMenuItem
            key={item.id || index}
            onSelect={() => item.onSelect?.()}
            className="flex items-center rounded-sm px-2 py-1.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            {item.label}
          </DropdownMenuItem>
        ))}
        {separator && <DropdownMenuSeparator />}
      </DropdownMenuContent>
    </DropdownMenu>
  );
});

Dropdown.displayName = 'Dropdown';