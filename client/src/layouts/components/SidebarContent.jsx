import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, matchPath, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, PanelLeftClose, PanelLeftOpen, Search, X } from 'lucide-react';
import Avatar from '@/components/ui/Avatar.jsx';
import Logo from '@/components/ui/Logo.jsx';
import { NAV_GROUPS, navigationFor } from '@/config/navigation.js';
import { roleMetaFor } from '@/constants/roles.js';
import { cn } from '@/utils/cn.js';

const STORAGE_KEY = 'sidebar-open-groups';
const isActiveItem = (item, pathname) => Boolean(matchPath({ path: item.to, end: Boolean(item.end) }, pathname));
const focusRing = 'outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25';

/** Sections in order; consecutive sections of one module (help desk, outpass) become one dropdown when a portal has both. */
function blocksOf(sections) {
  const grouped = new Set(sections.map((section) => section.group).filter(Boolean)).size > 1;
  const blocks = [];
  for (const section of sections) {
    const last = blocks.at(-1);
    if (grouped && section.group && last?.group === section.group) last.sections.push(section);
    else blocks.push(grouped && section.group ? { group: section.group, sections: [section] } : { sections: [section] });
  }
  return blocks;
}

function readOpen() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {};
  } catch {
    return {};
  }
}

function NavItem({ item, onNavigate, compact, context }) {
  return (
    <li>
      <NavLink
        to={item.to}
        end={item.end}
        onClick={onNavigate}
        title={compact ? item.label : undefined}
        aria-label={compact ? item.label : undefined}
        className={({ isActive }) =>
          cn(
            'group relative flex items-center gap-3 rounded-lg text-sm font-medium transition-colors',
            focusRing,
            compact ? 'mx-auto size-10 justify-center' : 'px-3 py-2',
            isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
          )
        }
      >
        {({ isActive }) => (
          <>
            {isActive && <span className={cn('absolute inset-y-1.5 w-1 rounded-r-full bg-brand-600', compact ? '-left-2' : '-left-3')} aria-hidden="true" />}
            <item.icon className={cn('size-[18px] shrink-0', isActive ? 'text-brand-600' : 'text-slate-400 group-hover:text-slate-500')} aria-hidden="true" />
            {!compact && (
              <span className="min-w-0 flex-1">
                <span className="block truncate">{item.label}</span>
                {context && <span className="block truncate text-[11px] font-normal text-slate-400">{context}</span>}
              </span>
            )}
          </>
        )}
      </NavLink>
    </li>
  );
}

function Section({ section, onNavigate, compact }) {
  return (
    <div>
      {section.title && !compact && <p className="mb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{section.title}</p>}
      <ul className="space-y-0.5">
        {section.items.map((item) => <NavItem key={item.to} item={item} onNavigate={onNavigate} compact={compact} />)}
      </ul>
    </div>
  );
}

/** One module (Help Desk, Outpass): a header card that folds its sections away. */
function Module({ block, expanded, active, onToggle, onNavigate }) {
  const meta = NAV_GROUPS.find((group) => group.key === block.group) ?? { label: block.group };
  const id = `nav-group-${block.group}`;
  const Icon = meta.icon;
  return (
    <div className={cn('rounded-xl border transition-colors', active ? 'border-brand-100 bg-brand-50/40' : 'border-slate-100 bg-slate-50/60')}>
      <button type="button" onClick={onToggle} aria-expanded={expanded} aria-controls={id} aria-label={meta.label}
        className={cn('flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition-colors hover:bg-white', focusRing)}>
        {Icon && (
          <span className={cn('grid size-8 shrink-0 place-items-center rounded-lg', active ? 'bg-brand-600 text-white' : 'bg-white text-slate-500 ring-1 ring-slate-200')}>
            <Icon className="size-4" aria-hidden="true" />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className={cn('block text-sm font-semibold', active ? 'text-brand-800' : 'text-slate-800')}>{meta.label}</span>
          {meta.hint && <span className="block truncate text-[11px] text-slate-500">{meta.hint}</span>}
        </span>
        <ChevronDown className={cn('size-4 shrink-0 text-slate-400 transition-transform duration-200', expanded && 'rotate-180')} aria-hidden="true" />
      </button>
      {/* Grid rows animate the height; `inert` keeps folded links out of tab order and screen readers. */}
      <div id={id} className={cn('grid transition-[grid-template-rows] duration-200 ease-out', expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')} inert={!expanded} aria-hidden={!expanded}>
        <div className="overflow-hidden">
          <div className="space-y-4 px-3 pb-3 pt-1">
            {block.sections.map((section) => <Section key={section.title} section={section} onNavigate={onNavigate} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Every page of the portal matching the search, with where it lives. */
function SearchResults({ sections, query, onNavigate }) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const results = sections.flatMap((section) => {
    const module = NAV_GROUPS.find((group) => group.key === section.group)?.label;
    const context = [module, section.title].filter(Boolean).join(' · ');
    return section.items.filter((item) => words.every((word) => `${item.label} ${context}`.toLowerCase().includes(word))).map((item) => ({ item, context }));
  });
  if (!results.length) return <p className="px-3 py-6 text-center text-sm text-slate-500">No pages match “{query}”.</p>;
  return (
    <ul className="space-y-0.5" aria-label="Search results">
      {results.map(({ item, context }) => <NavItem key={item.to} item={item} context={context} onNavigate={onNavigate} />)}
    </ul>
  );
}

export default function SidebarContent({ role, user, onNavigate, onLogout, collapsed = false, onToggleCollapsed }) {
  const sections = navigationFor(role, user);
  const meta = roleMetaFor(role, user);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const navRef = useRef(null);
  const searchRef = useRef(null);
  const [query, setQuery] = useState('');
  const blocks = blocksOf(sections);
  const activeGroup = blocks.find((block) => block.group && block.sections.some((section) => section.items.some((item) => isActiveItem(item, pathname))))?.group;
  // First visit: the module of the current page, else the first module (help desk), starts open.
  const [open, setOpen] = useState(() => {
    const stored = readOpen();
    const first = blocks.find((block) => block.group)?.group;
    const start = activeGroup ?? (Object.keys(stored).length ? null : first);
    return { ...stored, ...(start && { [start]: true }) };
  });
  // Going to a page of a closed module opens it.
  useEffect(() => {
    if (activeGroup) setOpen((current) => (current[activeGroup] ? current : { ...current, [activeGroup]: true }));
  }, [activeGroup]);
  // Keep the current page visible in a long menu (after a module has finished opening).
  useEffect(() => {
    const timer = setTimeout(() => navRef.current?.querySelector('[aria-current="page"]')?.scrollIntoView?.({ block: 'nearest' }), 220);
    return () => clearTimeout(timer);
  }, [pathname, collapsed]);
  // "/" jumps to the menu search from anywhere outside a text field.
  useEffect(() => {
    if (collapsed) return undefined;
    const onKey = (event) => {
      const typing = event.target.closest?.('input, textarea, select, [contenteditable="true"]');
      if (event.key === '/' && !typing && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [collapsed]);

  const toggle = (group) =>
    setOpen((current) => {
      const next = { ...current, [group]: !current[group] };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Private mode: the choice just isn't remembered.
      }
      return next;
    });
  const leaveSearch = () => {
    setQuery('');
    onNavigate?.();
  };
  const onSearchKey = (event) => {
    if (event.key === 'Escape') {
      setQuery('');
      event.currentTarget.blur();
    }
    if (event.key === 'Enter') {
      const first = navRef.current?.querySelector('[aria-label="Search results"] a');
      if (first) {
        navigate(first.getAttribute('href'));
        leaveSearch();
      }
    }
  };

  return (
    <div className="flex h-full flex-col bg-white">
      <div className={cn('flex h-16 shrink-0 items-center border-b border-slate-100', collapsed ? 'justify-center px-2' : 'justify-between gap-2 px-5')}>
        {!collapsed && (
          <Link to={meta.home} onClick={onNavigate} className={cn('min-w-0 rounded-lg', focusRing)}>
            <Logo />
          </Link>
        )}
        {onToggleCollapsed && (
          <button type="button" onClick={onToggleCollapsed} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={cn('rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700', focusRing)}>
            {collapsed ? <PanelLeftOpen className="size-[18px]" /> : <PanelLeftClose className="size-[18px]" />}
          </button>
        )}
      </div>

      {!collapsed && (
        <div className="space-y-3 px-4 pt-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-brand-700">
            <span className="size-1.5 rounded-full bg-brand-500" aria-hidden="true" />
            {meta.portal}
          </span>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input ref={searchRef} type="search" value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={onSearchKey}
              placeholder="Search menu" aria-label="Search menu"
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-9 text-sm text-slate-800 placeholder:text-slate-400 transition focus:border-brand-300 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-500/15 [&::-webkit-search-cancel-button]:hidden" />
            {query ? (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700">
                <X className="size-3.5" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-slate-200 bg-white px-1.5 font-sans text-[10px] font-medium text-slate-400" aria-hidden="true">/</kbd>
            )}
          </div>
        </div>
      )}

      <nav ref={navRef} className={cn('flex-1 overflow-y-auto py-4', collapsed ? 'px-2' : 'px-3')} aria-label="Main navigation">
        {query.trim() && !collapsed ? (
          <SearchResults sections={sections} query={query.trim()} onNavigate={leaveSearch} />
        ) : collapsed ? (
          // Icons only: every page stays one click away; modules are separated by a divider with their icon.
          <div className="space-y-3">
            {blocks.map((block, index) => {
              const Icon = NAV_GROUPS.find((group) => group.key === block.group)?.icon;
              return (
                <div key={block.group ?? block.sections[0].title ?? index} className={cn(index > 0 && 'border-t border-slate-100 pt-3')}>
                  {Icon && <Icon className="mx-auto mb-2 size-3.5 text-slate-300" aria-hidden="true" />}
                  <div className="space-y-0.5">
                    {block.sections.map((section, i) => <Section key={section.title ?? i} section={section} onNavigate={onNavigate} compact />)}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-5">
            {blocks.map((block, index) =>
              block.group ? (
                <Module key={block.group} block={block} expanded={Boolean(open[block.group])} active={block.group === activeGroup} onToggle={() => toggle(block.group)} onNavigate={onNavigate} />
              ) : (
                <Section key={block.sections[0].title ?? index} section={block.sections[0]} onNavigate={onNavigate} />
              ),
            )}
          </div>
        )}
      </nav>

      <div className="border-t border-slate-100 p-3">
        <div className={cn('flex items-center gap-3 rounded-xl p-2', collapsed && 'flex-col gap-2 p-0')}>
          <span title={collapsed ? `${user.fullName} · ${user.email}` : undefined}><Avatar name={user.fullName} /></span>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">{user.fullName}</p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
          )}
          <button type="button" onClick={onLogout} aria-label="Sign out" title="Sign out"
            className={cn('rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600', focusRing)}>
            <LogOut className="size-[18px]" />
          </button>
        </div>
      </div>
    </div>
  );
}
