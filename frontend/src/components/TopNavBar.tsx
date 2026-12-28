import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Moon,
  PanelLeft,
  PanelLeftClose,
  Settings,
  Sparkles,
  Sun,
} from 'lucide-react';
import { APP_BRAND, NAV_ROUTES } from '../data/uiConfig';
import { AgoraColumnLogo } from './AgoraColumnLogo';

export interface TopNavBarProps {
  readonly leftSidebarOpen: boolean;
  readonly isNightTheme: boolean;
  readonly llmReady: boolean;
  readonly llmModelLabel: string;
  readonly onToggleLeftSidebar: () => void;
  readonly onToggleDayNight: () => void;
  readonly onOpenApiConfig: () => void;
  readonly onOpenCards: () => void;
  readonly onOpenSettings: () => void;
}

export const TopNavBar: React.FC<TopNavBarProps> = ({
  leftSidebarOpen,
  isNightTheme,
  llmReady,
  llmModelLabel,
  onToggleLeftSidebar,
  onToggleDayNight,
  onOpenApiConfig,
  onOpenCards,
  onOpenSettings,
}) => {
  const location = useLocation();
  const hasLeftSidebar = location.pathname === '/' || location.pathname === '/library';
  const isAtlasRoute =
    location.pathname === '/constellation' ||
    location.pathname === '/timeline' ||
    location.pathname === '/debate';

  return (
    <header className="fixed inset-x-0 top-0 z-40 h-[52px] border-b border-hairline bg-paper/95 dark:bg-paper/95 backdrop-blur-md transition-colors duration-200">
      <div className="flex h-full w-full items-center justify-between gap-3 px-3 sm:px-5">
        {/* Left: Sidebar Toggle + Athenian Column Logo Home Link */}
        <div className="flex min-w-0 items-center gap-2">
          {hasLeftSidebar && (
            <button
              type="button"
              onClick={onToggleLeftSidebar}
              aria-label={leftSidebarOpen ? '收起左侧栏' : '展开左侧栏'}
              title={leftSidebarOpen ? '收起左侧栏' : '展开左侧栏'}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control text-graphite dark:text-graphite transition-colors hover:bg-parchment dark:hover:bg-parchment hover:text-ink dark:hover:text-ink"
            >
              {leftSidebarOpen ? (
                <PanelLeftClose className="h-4 w-4" />
              ) : (
                <PanelLeft className="h-4 w-4" />
              )}
            </button>
          )}

          <Link
            to="/"
            className="group flex shrink-0 items-center gap-2 font-serif text-[17px] font-semibold tracking-tight text-ink dark:text-ink transition-opacity hover:opacity-80"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-control border border-hairline bg-sheet dark:bg-sheet text-academy dark:text-academy transition-colors group-hover:border-academy/50">
              <AgoraColumnLogo className="h-[20px] w-[20px]" />
            </span>
            <span>{APP_BRAND.name}</span>
          </Link>
        </div>

        {/* Center: Clean 3-Scene Primary Navigation (Each tab = 1 clear thinking scenario) */}
        <nav aria-label="核心学习场景" className="flex h-[52px] items-center gap-5 sm:gap-7">
          {NAV_ROUTES.map((item) => {
            const isActive =
              item.mode === 'atlas'
                ? isAtlasRoute
                : location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={
                  isActive
                    ? 'flex h-full items-center border-b-2 border-academy text-[13.5px] font-semibold text-academy dark:text-academy transition-colors whitespace-nowrap'
                    : 'flex h-full items-center border-b-2 border-transparent text-[13.5px] font-medium text-graphite dark:text-graphite transition-colors hover:text-ink dark:hover:text-ink whitespace-nowrap'
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Quiet Essential Controls (API Status Pill + Day/Night + Notes + Settings) */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            data-testid="top-api-config-btn"
            onClick={onOpenApiConfig}
            title={llmReady ? `已接入模型：${llmModelLabel}（点击修改）` : '接入大模型 API 开启真实 AI 对话'}
            className={
              llmReady
                ? 'inline-flex items-center gap-1.5 rounded-full border border-sage/40 bg-sage/10 px-3 py-1.5 text-[11.5px] font-medium text-sage transition-colors hover:bg-sage/15 whitespace-nowrap'
                : 'inline-flex items-center gap-1.5 rounded-full border border-academy/35 bg-academy/10 px-3 py-1.5 text-[11.5px] font-medium text-academy transition-colors hover:bg-academy/20 whitespace-nowrap'
            }
          >
            <span
              className={
                llmReady
                  ? 'h-1.5 w-1.5 rounded-full bg-sage'
                  : 'h-1.5 w-1.5 rounded-full bg-academy'
              }
            />
            <Sparkles className="h-3 w-3" />
            <span className="hidden max-w-[110px] truncate sm:inline">
              {llmReady ? llmModelLabel : '接入 AI API'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleDayNight}
            aria-label={isNightTheme ? '切换日间纸墨主题' : '切换深夜琥珀主题'}
            title={isNightTheme ? '日间（纸墨）' : '深夜（石板琥珀）'}
            className="flex h-8 w-8 items-center justify-center rounded-control text-graphite dark:text-graphite transition-colors hover:bg-parchment dark:hover:bg-parchment hover:text-ink dark:hover:text-ink"
          >
            {isNightTheme ? (
              <Sun className="h-4 w-4 text-academy" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCards}
            title="我的概念卡片与三色边注本"
            className="flex h-8 w-8 items-center justify-center rounded-control text-graphite dark:text-graphite transition-colors hover:bg-parchment dark:hover:bg-parchment hover:text-ink dark:hover:text-ink"
          >
            <BookOpen className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            title="主题与课包设置"
            className="flex h-8 w-8 items-center justify-center rounded-control text-graphite dark:text-graphite transition-colors hover:bg-parchment dark:hover:bg-parchment hover:text-ink dark:hover:text-ink"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default TopNavBar;
