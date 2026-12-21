import React from 'react';
import { Avatar as RadixAvatar, AvatarImage, AvatarFallback } from '@radix-ui/react-avatar';
import { cn } from '@techquest/shared';

export const Avatar = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { asChild?: boolean; src?: string; alt?: string }
>((props, ref) => {
  const { asChild, children, className, src, alt, ...rest } = props;
  if (asChild) {
    return <RadixAvatar ref={ref} className={cn('rounded-full', className)} {...rest}>{children}</RadixAvatar>;
  }
  return (
    <RadixAvatar
      ref={ref}
      className={cn(
        'rounded-full w-10 h-10 flex items-center justify-center',
        className
      )}
      {...rest}
    >
      {children}
      {src ? (
        <AvatarImage src={src} alt={alt ?? ''} />
      ) : (
        <AvatarFallback>{children ?? ''}</AvatarFallback>
      )}
    </RadixAvatar>
  );
});

Avatar.displayName = 'Avatar';