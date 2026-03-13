import * as React from "react";
import { cn } from "@/lib/utils";
import { Link, useLocation } from "wouter";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, X } from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon?: React.ReactNode;
  badge?: string | number;
}

interface NavGroup {
  title?: string;
  items: NavItem[];
}

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Logo 或品牌元素 */
  logo?: React.ReactNode;
  /** 导航组 */
  navigation: NavGroup[];
  /** 底部内容 */
  footer?: React.ReactNode;
  /** 侧边栏宽度 */
  width?: number;
  /** 是否可折叠 */
  collapsible?: boolean;
  /** 是否折叠状态 */
  collapsed?: boolean;
  /** 折叠状态变化回调 */
  onCollapsedChange?: (collapsed: boolean) => void;
}

const Sidebar = React.forwardRef<HTMLDivElement, SidebarProps>(
  (
    {
      className,
      logo,
      navigation,
      footer,
      width = 260,
      collapsible = false,
      collapsed = false,
      onCollapsedChange,
      ...props
    },
    ref
  ) => {
    const [location] = useLocation();

    const sidebarContent = (
      <>
        {/* Logo 区域 */}
        {logo && (
          <div className="flex h-14 items-center px-4 border-b border-sidebar-border">
            {logo}
          </div>
        )}

        {/* 导航区域 */}
        <ScrollArea className="flex-1 py-4">
          <nav className="space-y-6 px-3">
            {navigation.map((group, groupIndex) => (
              <div key={groupIndex} className="space-y-1">
                {group.title && (
                  <h4 className="px-3 mb-2 text-xs font-semibold text-sidebar-foreground/60 uppercase tracking-wider">
                    {group.title}
                  </h4>
                )}
                {group.items.map((item, itemIndex) => {
                  const isActive = location === item.href;
                  return (
                    <Link key={itemIndex} href={item.href}>
                      <span
                        className={cn(
                          "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                          isActive
                            ? "bg-sidebar-accent text-sidebar-accent-foreground"
                            : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                        )}
                      >
                        {item.icon && (
                          <span className="shrink-0 [&>svg]:size-4">
                            {item.icon}
                          </span>
                        )}
                        <span className="flex-1 truncate">{item.label}</span>
                        {item.badge !== undefined && (
                          <span className="ml-auto shrink-0 rounded-full bg-sidebar-primary px-2 py-0.5 text-xs font-medium text-sidebar-primary-foreground">
                            {item.badge}
                          </span>
                        )}
                      </span>
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
        </ScrollArea>

        {/* 底部区域 */}
        {footer && (
          <>
            <Separator className="bg-sidebar-border" />
            <div className="p-4">{footer}</div>
          </>
        )}
      </>
    );

    return (
      <aside
        ref={ref}
        style={{ width: collapsed ? 64 : width }}
        className={cn(
          "hidden lg:flex flex-col h-screen bg-sidebar text-sidebar-foreground border-r border-sidebar-border transition-all duration-300",
          className
        )}
        {...props}
      >
        {sidebarContent}
      </aside>
    );
  }
);
Sidebar.displayName = "Sidebar";

// 移动端侧边栏
interface MobileSidebarProps extends Omit<SidebarProps, "collapsible" | "collapsed" | "onCollapsedChange"> {
  /** 触发按钮 */
  trigger?: React.ReactNode;
}

const MobileSidebar = React.forwardRef<HTMLDivElement, MobileSidebarProps>(
  ({ logo, navigation, footer, trigger, ...props }, ref) => {
    const [open, setOpen] = React.useState(false);
    const [location] = useLocation();

    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          {trigger || (
            <Button variant="ghost" size="icon" className="lg:hidden">
              <Menu className="size-5" />
              <span className="sr-only">Toggle menu</span>
            </Button>
          )}
        </SheetTrigger>
        <SheetContent side="left" className="w-[280px] p-0 bg-sidebar">
          <div ref={ref} className="flex flex-col h-full" {...props}>
            {/* Logo 区域 */}
            {logo && (
              <div className="flex h-14 items-center justify-between px-4 border-b border-sidebar-border">
                {logo}
              </div>
            )}

            {/* 导航区域 */}
            <ScrollArea className="flex-1 py-4">
              <nav className="space-y-6 px-3">
                {navigation.map((group, groupIndex) => (
                  <div key={groupIndex} className="space-y-1">
                    {group.title && (
                      <h4 className="px-3 mb-2 text-xs font-semibold text-sidebar-foreground/60 uppercase tracking-wider">
                        {group.title}
                      </h4>
                    )}
                    {group.items.map((item, itemIndex) => {
                      const isActive = location === item.href;
                      return (
                        <Link key={itemIndex} href={item.href}>
                          <span
                            onClick={() => setOpen(false)}
                            className={cn(
                              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                              isActive
                                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                                : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                            )}
                          >
                            {item.icon && (
                              <span className="shrink-0 [&>svg]:size-4">
                                {item.icon}
                              </span>
                            )}
                            <span className="flex-1 truncate">{item.label}</span>
                            {item.badge !== undefined && (
                              <span className="ml-auto shrink-0 rounded-full bg-sidebar-primary px-2 py-0.5 text-xs font-medium text-sidebar-primary-foreground">
                                {item.badge}
                              </span>
                            )}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                ))}
              </nav>
            </ScrollArea>

            {/* 底部区域 */}
            {footer && (
              <>
                <Separator className="bg-sidebar-border" />
                <div className="p-4">{footer}</div>
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>
    );
  }
);
MobileSidebar.displayName = "MobileSidebar";

export { Sidebar, MobileSidebar };
export type { NavItem, NavGroup, SidebarProps, MobileSidebarProps };
