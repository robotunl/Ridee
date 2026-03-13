import * as React from "react";
import { cn } from "@/lib/utils";
import { FileQuestion, Inbox, Search, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

type EmptyStateVariant = "default" | "search" | "error" | "no-data";

interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  /** 变体类型 */
  variant?: EmptyStateVariant;
  /** 图标，可自定义 */
  icon?: React.ReactNode;
  /** 标题 */
  title: string;
  /** 描述文字 */
  description?: string;
  /** 主要操作按钮文字 */
  actionLabel?: string;
  /** 主要操作回调 */
  onAction?: () => void;
  /** 次要操作按钮文字 */
  secondaryActionLabel?: string;
  /** 次要操作回调 */
  onSecondaryAction?: () => void;
}

const variantIcons: Record<EmptyStateVariant, React.ReactNode> = {
  default: <Inbox className="size-12 text-muted-foreground/50" />,
  search: <Search className="size-12 text-muted-foreground/50" />,
  error: <AlertCircle className="size-12 text-destructive/50" />,
  "no-data": <FileQuestion className="size-12 text-muted-foreground/50" />,
};

const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  (
    {
      className,
      variant = "default",
      icon,
      title,
      description,
      actionLabel,
      onAction,
      secondaryActionLabel,
      onSecondaryAction,
      ...props
    },
    ref
  ) => {
    const displayIcon = icon ?? variantIcons[variant];

    return (
      <div
        ref={ref}
        className={cn(
          "flex flex-col items-center justify-center py-12 px-4 text-center",
          className
        )}
        {...props}
      >
        {/* 图标 */}
        <div className="mb-4">{displayIcon}</div>

        {/* 标题 */}
        <h3 className="text-lg font-medium text-foreground mb-1">{title}</h3>

        {/* 描述 */}
        {description && (
          <p className="text-sm text-muted-foreground max-w-sm mb-6">
            {description}
          </p>
        )}

        {/* 操作按钮 */}
        {(actionLabel || secondaryActionLabel) && (
          <div className="flex items-center gap-3">
            {secondaryActionLabel && (
              <Button variant="outline" onClick={onSecondaryAction}>
                {secondaryActionLabel}
              </Button>
            )}
            {actionLabel && <Button onClick={onAction}>{actionLabel}</Button>}
          </div>
        )}
      </div>
    );
  }
);
EmptyState.displayName = "EmptyState";

export { EmptyState };
