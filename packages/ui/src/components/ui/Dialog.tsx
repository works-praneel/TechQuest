import React from 'react';
import {
  Dialog as RadixDialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@radix-ui/react-dialog';
import { cn } from '@techquest/shared';

export const Dialog = React.forwardRef<
  HTMLDivElement,
  Omit<React.ComponentPropsWithoutRef<'div'>, 'dir'> & {
    asChild?: boolean;
    title?: string;
    description?: string;
    cancelButton?: string;
    confirmButton?: string;
  }
>((props, _ref) => {
  const {
    asChild,
    children,
    className,
    title,
    description,
    cancelButton,
    confirmButton,
    ...rest
  } = props;
  if (asChild) {
    return <RadixDialog {...rest}>{children}</RadixDialog>;
  }
  return (
    <RadixDialog {...rest}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent
        className={cn(
          'hidden w-full max-w-lg bg-white rounded-lg border border-slate-700 p-6 shadow-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 p-0',
          className
        )}
      >
        <div className="flex items-baseline justify-between space-x-2">
          <DialogTitle className="text-xl font-semibold">{title ?? ''}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </div>
        {children}
        <div className="flex justify-end space-x-2">
          {cancelButton && <button className="btn btn-ghost">{cancelButton}</button>}
          {confirmButton && <button className="btn btn-primary">{confirmButton}</button>}
        </div>
      </DialogContent>
    </RadixDialog>
  );
});

Dialog.displayName = 'Dialog';