import React from 'react';
import { Tabs as RadixTabs, TabsList } from '@radix-ui/react-tabs';
import { cn } from '@techquest/shared';

export const Tabs = React.forwardRef<
  HTMLDivElement,
  Omit<React.ComponentPropsWithoutRef<'div'>, 'dir'> & {
    defaultValue?: string;
    value?: string;
    onValueChange?: (value: string) => void;
  }
>((props, ref) => {
  const { defaultValue, value, onValueChange, children, className, ...rest } = props;
  return (
    <RadixTabs
      ref={ref}
      defaultValue={defaultValue}
      value={value}
      onValueChange={onValueChange}
      {...rest}
    >
      <TabsList className={cn('border-b pb-1 mb-2', className)}>
        {React.Children.map(children, (child) => {
          if (!React.isValidElement(child)) {
            return child;
          }
          const trigger = child as React.ReactElement<{ value?: string; className?: string }>;
          return React.cloneElement(trigger, {
            className: cn(
              'inline-flex rounded-md px-3 py-1.5 text-sm font-medium transition-all data-[state=active]:bg-primary/20 data-[state=active]:text-primary data-[state=active:hover:bg-primary/30',
              trigger.props.className,
            ),
          });
        })}
      </TabsList>
      {React.Children.map(children, (child) => {
        if (!React.isValidElement(child)) {
          return child;
        }
        const content = child as React.ReactElement<{ className?: string }>;
        return React.cloneElement(content, {
          className: cn('pt-1', content.props.className),
        });
      })}
    </RadixTabs>
  );
});

Tabs.displayName = 'Tabs';