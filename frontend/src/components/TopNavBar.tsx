import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  ChevronDown,
  Compass,
  Focus,
  Moon,
  PanelLeft,
  PanelLeftClose,
  Route as RouteIcon,
  Settings,
  Sun,
} from 'lucide-react';
import { APP_BRAND, NAV_ROUTES } from '../data/uiConfig';
import type { CurriculumPack } from '../types/atlas';
import { AgoraColumnLogo } from './AgoraColumnLogo';

export interface TopNavBarProps {
  readonly pack: CurriculumPack;
  readonly scope: string;
  readonly currentTopicTitle: string;
  readonly leftSidebarOpen: boolean;
  readonly focusMode: boolean;
  readonly isNightTheme: boolean;
  readonly pathModeActive: boolean;
  readonly tourActive: boolean;
  readonly onToggleLeftSidebar: () => void;
  readonly onScopeChange: (scope: string) => void;
  readonly onToggleFocusMode: () => void;
  readonly onToggleDayNight: () => void;
  readonly onTogglePathMode: () => void;
  readonly onStartTour: () => void;
  readonly onOpenCards: () => void;
  readonly onOpenSettings: () => void;
}

export const TopNavBar: React.FC<TopNavBarProps> = ({
  pack,
  scope,
  currentTopicTitle,
  leftSidebarOpen,
  focusMode,
  isNightTheme,
  pathModeActive,
  tourActive,
  onToggleLeftSidebar,
  onScopeChange,
  onToggleFocusMode,
  onToggleDayNight,
  onTogglePathMode,
  onStartTour,
  onOpenCards,
  onOpenSettings,
}) => {
  const location = useLocation();
  const isAgoraRoute = location.pathname === '/';
  const isLibraryRoute = location.pathname === '/library';
  const isSpatialRoute =
    location.pathname === '/constellation' || location.pathname === '/timeline';

  return (
    <header className="fixed inset-x-0 top-0 z-30 h-[52px] border-b border-hairline bg-paper/95 dark:bg-paper/95 backdrop-blur-md transition-colors duration-200">
      <div className="flex h-full w-full items-center justify-between gap-2 px-3 sm:px-4">
        {/* Left: Sidebar collapse toggle, Agora Logo Home Link, Week/Scope Pill */}
        <div className="flex min-w-0 items-center gap-2">
          {(isAgoraRoute || isLibraryRoute) && (
            <button
              type="button"
              onClick={onToggleLeftSidebar}
              aria-label={leftSidebarOpen ? '收起左侧边栏' : '展开左侧边栏'}
              title={leftSidebarOpen ? '收起左侧栏' : '展开左侧栏'}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control text-graphite dark:text-graphite transition-colors hover:bg-parchment dark:hover:bg-parchment hover:text-ink dark:hover:text-ink"
            >
              {leftSidebarOpen && !focusMode ? (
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

          <span className="hidden h-4 w-px bg-hairlineStrong lg:block" />

          <div className="relative hidden shrink-0 sm:block">
            <select
              aria-label="切换学习范围"
              value={scope}
              onChange={(e) => onScopeChange(e.target.value)}
              className="h-7 w-[156px] appearance-none truncate rounded-full border border-hairline bg-parchment dark:bg-parchment pl-3 pr-7 text-[11.5px] font-medium text-softInk dark:text-softInk outline-none transition-colors hover:border-hairlineStrong focus:border-academy"
            >
              <option value={APP_BRAND.globalScopeId}>
                全景总图（{pack.weeks.length}周）
              </option>
              {pack.weeks.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.id} · {w.theme}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-graphite" />
          </div>
        </div>

        {/* Center: Current Discussion Topic + 4 Clean Route Links */}
        <div className="flex min-w-0 items-center gap-3 lg:gap-5">
          {isAgoraRoute && (
            <div className="hidden items-center gap-3 border-r border-hairline pr-3 xl:flex">
              <span className="max-w-[200px] truncate font-serif text-[14.5px] font-semibold text-ink dark:text-ink">
                {currentTopicTitle}
              </span>
            </div>
          )}

          <nav aria-label="主视图切换" className="flex h-[52px] items-center gap-2.5 sm:gap-4">
            {NAV_ROUTES.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={
                    isActive
                      ? 'flex h-full items-center border-b-2 border-academy text-[13px] font-semibold text-academy dark:text-academy transition-colors whitespace-nowrap'
                      : 'flex h-full items-center border-b-2 border-transparent text-[13px] font-medium text-graphite dark:text-graphite transition-colors hover:text-ink dark:hover:text-ink whitespace-nowrap'
                  }
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: Focus Mode, Seamless Day/Night Toggle, Studio Utilities */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={onToggleFocusMode}
            title="切换专注模式（隐藏左右侧边栏）"
            className={
              focusMode
                ? 'inline-flex items-center gap-1.5 rounded-full border border-academy bg-academy px-2.5 py-1 text-[11.5px] font-medium text-onAcademy transition-all whitespace-nowrap'
                : 'inline-flex items-center gap-1.5 rounded-full border border-hairline bg-parchment dark:bg-parchment px-2.5 py-1 text-[11.5px] font-medium text-softInk dark:text-softInk transition-all hover:border-hairlineStrong hover:text-ink dark:hover:text-ink whitespace-nowrap'
            }
          >
            <Focus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">专注模式</span>
          </button>

          <button
            type="button"
            onClick={onToggleDayNight}
            aria-label={isNightTheme ? '切换日间纸墨主题' : '切换深夜琥珀主题'}
            title={isNightTheme ? '切换日间（纸墨）' : '切换深夜（深石板灰+琥珀金）'}
            className="flex h-8 w-8 items-center justify-center rounded-control border border-transparent text-graphite dark:text-graphite transition-colors hover:border-hairline hover:bg-parchment dark:hover:bg-parchment hover:text-ink dark:hover:text-ink"
          >
            {isNightTheme ? (
              <Sun className="h-4 w-4 text-academy" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <span className="mx-0.5 hidden h-4 w-px bg-hairline sm:block" />

          <button
            type="button"
            onClick={onStartTour}
            title="启动本周每日命题巡游"
            className={
              tourActive
                ? 'inline-flex items-center gap-1 rounded-control border border-academy/40 bg-academy/10 px-2 py-1 text-[11.5px] font-semibold text-academy transition-colors whitespace-nowrap'
                : 'inline-flex items-center gap-1 rounded-control px-2 py-1 text-[11.5px] font-medium text-graphite dark:text-graphite transition-colors hover:bg-parchment dark:hover:bg-parchment hover:text-ink dark:hover:text-ink whitespace-nowrap'
            }
          >
            <Compass className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">巡游</span>
          </button>

          {isSpatialRoute && (
            <button
              type="button"
              onClick={onTogglePathMode}
              title="最短思想交锋寻路"
              className={
                pathModeActive
                  ? 'inline-flex items-center gap-1 rounded-control border border-ochre bg-ochre/12 px-2 py-1 text-[11.5px] font-semibold text-ochre transition-colors whitespace-nowrap'
                  : 'inline-flex items-center gap-1 rounded-control px-2 py-1 text-[11.5px] font-medium text-graphite dark:text-graphite transition-colors hover:bg-parchment dark:hover:bg-parchment hover:text-ink dark:hover:text-ink whitespace-nowrap'
              }
            >
              <RouteIcon className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">寻路</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCards}
            title="概念边界卡库与三色边注本"
            className="inline-flex items-center gap-1 rounded-control px-2 py-1 text-[11.5px] font-medium text-graphite dark:text-graphite transition-colors hover:bg-parchment dark:hover:bg-parchment hover:text-ink dark:hover:text-ink whitespace-nowrap"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">卡片</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            title="个性化设置与开源课包"
            className="inline-flex items-center gap-1 rounded-control px-2 py-1 text-[11.5px] font-medium text-graphite dark:text-graphite transition-colors hover:bg-parchment dark:hover:bg-parchment hover:text-ink dark:hover:text-ink whitespace-nowrap"
          >
            <Settings className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">设置</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default TopNavBar;
