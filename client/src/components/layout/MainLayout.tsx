import * as React from "react";
import { cn } from "@/lib/utils";
import { Sidebar, MobileSidebar, NavGroup } from "./Sidebar";

interface MainLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Logo 或品牌元素 */
  logo?: React.ReactNode;
  /** 导航组 */
  navigation: NavGroup[];
  /** 侧边栏底部内容 */
  sidebarFooter?: React.ReactNode;
  /** 顶部栏内容 */
  header?: React.ReactNode;
  /** 侧边栏宽度 */
  sidebarWidth?: number;
}

const MainLayout = React.forwardRef<HTMLDivElement, MainLayoutProps>(
  (
    {
      className,
      children,
      logo,
      navigation,
      sidebarFooter,
      header,
      sidebarWidth = 260,
      ...props
    },
    ref
  ) => {
    return (
      <div ref={ref} className={cn("flex h-screen", className)} {...props}>
        {/* 桌面端侧边栏 */}
        <Sidebar
          logo={logo}
          navigation={navigation}
          footer={sidebarFooter}
          width={sidebarWidth}
        />

        {/* 主内容区域 */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* 顶部栏 */}
          <header className="h-14 border-b border-border bg-background flex items-center px-4 gap-4 shrink-0">
            {/* 移动端菜单按钮 */}
            <MobileSidebar
              logo={logo}
              navigation={navigation}
              footer={sidebarFooter}
            />

            {/* 自定义头部内容 */}
            {header && <div className="flex-1 flex items-center">{header}</div>}
          </header>

          {/* 页面内容 */}
          <main className="flex-1 overflow-auto bg-background">
            {children}
          </main>
        </div>
      </div>
    );
  }
);
MainLayout.displayName = "MainLayout";

export { MainLayout };
