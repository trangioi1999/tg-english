import { useEffect, useRef, useState } from 'react';
import { NavLink, Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import Icon from './Icon.jsx';
import { ThemeButton } from './ThemeControls.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useStore } from '../hooks/useStore.js';
import { useToday } from '../hooks/useToday.js';
import { authMode } from '../services/auth.js';
import { getCheckins } from '../services/store.js';
import { dayOf } from '../lib/plan.js';
import { canMakeUp } from '../lib/progress.js';
import { addDays, dmy, weekdayName } from '../lib/dates.js';
import { APP_NAME } from '../brand.js';
import './AppShell.css';

const NAV = {
  student: [
    { to: '/today', end: true, label: 'Hôm nay', icon: 'today' },
    { to: '/vocab', label: 'Kho từ', icon: 'vocab' },
    { to: '/plan', label: 'Lộ trình', icon: 'plan', count: 'missed' },
    { to: '/settings', label: 'Cài đặt', icon: 'gear' },
  ],
  coach: [
    { to: '/coach', end: true, label: 'Tổng quan', icon: 'dash' },
    { to: '/coach/settings', label: 'Cài đặt', icon: 'gear' },
  ],
};
const ROLE = { student: 'Người học', coach: 'Người kèm' };
const FOLD_KEY = 'side-mini';
const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || '');

/** Study days of the past week still waiting for a make-up: the one count in the sidebar that asks for action. */
function useMissedCount(enabled) {
  const checkins = useStore(getCheckins);
  const today = useToday();
  if (!enabled) return 0;
  let n = 0;
  for (let i = 1; i <= 6; i++) if (canMakeUp(dayOf(addDays(today, -i)), checkins, today)) n++;
  return n;
}

function AccountMenu({ user, settingsTo, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef();
  useEffect(() => {
    if (!open) return;
    const close = e => { if (!ref.current.contains(e.target)) setOpen(false); };
    const esc = e => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <div className="account" ref={ref}>
      <button type="button" className="avatar" aria-haspopup="menu" aria-expanded={open} aria-label="Tài khoản" onClick={() => setOpen(o => !o)}>
        {user.name.charAt(0)}
      </button>
      {open && (
        <div className="pop menu" role="menu">
          <div className="who"><b>{user.name}</b><small>{user.email}</small></div>
          <div className="um-sep" />
          <Link className="um" role="menuitem" to={settingsTo} onClick={() => setOpen(false)}><Icon name="gear" size={18} />Cài đặt</Link>
          <button type="button" className="um danger" role="menuitem" onClick={onLogout}><Icon name="logout" size={18} />Đăng xuất</button>
        </div>
      )}
    </div>
  );
}

/** Word search in the top bar; ⌘K / Ctrl+K jumps to it from anywhere. */
function TopSearch() {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const [q, setQ] = useState(() => (pathname === '/vocab/search' ? new URLSearchParams(search).get('q') || '' : ''));
  const ref = useRef();
  useEffect(() => { if (pathname !== '/vocab/search') setQ(''); }, [pathname]);
  useEffect(() => {
    const onKey = e => {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); ref.current && ref.current.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  return (
    <form className="search" role="search" onSubmit={e => { e.preventDefault(); if (q.trim()) { navigate('/vocab/search?q=' + encodeURIComponent(q.trim())); ref.current.blur(); } }}
      onClick={() => ref.current.focus()}>
      <Icon name="search" size={16} />
      <input ref={ref} type="search" enterKeyHint="search" value={q} onChange={e => setQ(e.target.value)}
        onKeyDown={e => { if (e.key === 'Escape') e.currentTarget.blur(); }} placeholder="Tìm từ hoặc nghĩa…" aria-label="Tìm từ" />
      <kbd>{isMac ? '⌘K' : 'Ctrl K'}</kbd>
    </form>
  );
}

export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const today = useToday();
  const items = NAV[user.role];
  const missed = useMissedCount(user.role === 'student');
  const [mini, setMini] = useState(() => { try { return localStorage.getItem(FOLD_KEY) === '1'; } catch (e) { return false; } });
  const fold = () => setMini(m => { const n = !m; try { localStorage.setItem(FOLD_KEY, n ? '1' : '0'); } catch (e) { /* ignore */ } return n; });
  const doLogout = async () => { await logout(); navigate('/', { replace: true }); };
  const cloud = authMode() === 'firebase';
  const settingsTo = items[items.length - 1].to;
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <div className={'window' + (mini ? ' side-mini' : '')}>
      <aside className="side" aria-label="Thanh bên">
        <Link className="brand" to={items[0].to}>
          <span className="logo" aria-hidden="true">T</span>
          <span className="brand-t"><b>{APP_NAME}</b><small>Lộ trình TOEIC 700</small></span>
        </Link>
        <nav className="side-nav" aria-label="Điều hướng chính">
          {items.map(it => {
            const n = it.count === 'missed' ? missed : 0;
            return (
              <NavLink key={it.to} to={it.to} end={it.end} className="nav" title={mini ? it.label : undefined}>
                <span className="ico"><Icon name={it.icon} size={19} /></span>
                <span className="lb">{it.label}</span>
                {n > 0 && <span className="n hot" aria-label={`${n} buổi cần học bù`}>{n}</span>}
              </NavLink>
            );
          })}
        </nav>
        <div className="grow" />
        <Link className="me" to={settingsTo} title={mini ? user.name : undefined}>
          <span className="avatar" aria-hidden="true">{user.name.charAt(0)}</span>
          <span className="me-t"><b>{user.name}</b><small>{ROLE[user.role]}</small></span>
        </Link>
        <div className={'conn' + (cloud ? '' : ' local')} title={cloud ? 'Dữ liệu đồng bộ trên Firebase' : 'Dữ liệu chỉ lưu trên trình duyệt này'}>
          <span className={'dot' + (cloud ? '' : ' idle')} />
          <span className="conn-t">{cloud ? 'Đồng bộ đám mây' : 'Lưu trên máy này'}</span>
        </div>
      </aside>
      <button type="button" className="side-fold" aria-label={mini ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'} aria-expanded={!mini} onClick={fold}>
        <Icon name="chevL" size={14} strokeWidth={2} />
      </button>
      <main className="main">
        <header className="top">
          <div className="top-l">
            <Link className="brand top-brand" to={items[0].to}><span className="logo" aria-hidden="true">T</span><b>{APP_NAME}</b></Link>
            <span className="when">{weekdayName(today)}, {dmy(today)}</span>
          </div>
          {user.role === 'student' ? <TopSearch /> : <span />}
          <div className="top-r">
            <ThemeButton />
            <AccountMenu user={user} settingsTo={settingsTo} onLogout={doLogout} />
          </div>
        </header>
        <div className="scroll"><Outlet /></div>
      </main>
      <nav className="tabbar" aria-label="Điều hướng chính">
        {items.map(it => (
          <NavLink key={it.to} to={it.to} end={it.end}><Icon name={it.icon} size={20} />{it.label}</NavLink>
        ))}
      </nav>
    </div>
  );
}
