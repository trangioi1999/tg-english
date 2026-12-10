import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/Icon.jsx';
import NotifyCard from '../../components/NotifyCard.jsx';
import { ThemePicker } from '../../components/ThemeControls.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useStore } from '../../hooks/useStore.js';
import { authMode } from '../../services/auth.js';
import { getSettings, setSettings } from '../../services/store.js';
import { kv } from '../../services/kv.js';
import { decodeData, mergeInto } from '../../lib/migrate.js';
import './student.css';

/** TG Dock switch row: the whole row is the label, the checkbox draws as a switch. */
export function SwitchRow({ title, hint, checked, onChange }) {
  return (
    <label className="sw">
      <span className="t"><b>{title}</b>{hint && <small>{hint}</small>}</span>
      <input type="checkbox" role="switch" checked={checked} onChange={e => onChange(e.target.checked)} />
    </label>
  );
}

const ROLE = { student: 'Người học', coach: 'Người kèm' };

export function AccountCard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const cloud = authMode() === 'firebase';
  return (
    <section className="card who-card">
      <span className="avatar lg" aria-hidden="true">{user.name.charAt(0)}</span>
      <span className="tx">
        <b>{user.name}</b>
        <small>{user.email}</small>
        <span className="inline"><span className="pill blue">{ROLE[user.role]}</span><span className={'pill ' + (cloud ? 'green' : 'grey')}>{cloud ? 'Đồng bộ đám mây' : 'Lưu trên máy này'}</span></span>
      </span>
      <button type="button" className="btn danger sm" onClick={async () => { await logout(); navigate('/', { replace: true }); }}><Icon name="logout" size={16} />Đăng xuất</button>
    </section>
  );
}

/** Paste the code from the old site's "Chuyển dữ liệu" page. Reloads so every screen reads the merged data. */
export function ImportBox({ after }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const run = e => {
    e.preventDefault();
    try {
      mergeInto(kv, decodeData(code));
      location.assign(after || location.pathname);
    } catch (err) { setError(err.message); }
  };
  return (
    <form className="card import-box" onSubmit={run}>
      <div className="card-h"><h2>Nhập dữ liệu từ bản cũ</h2></div>
      <div className="field">
        <label htmlFor="import-code">Mã dữ liệu</label>
        <textarea id="import-code" className="input mono" rows={3} value={code} onChange={e => { setCode(e.target.value); setError(''); }}
          spellCheck={false} autoComplete="off" aria-invalid={error ? 'true' : undefined} aria-describedby={error ? 'import-error' : 'import-hint'} />
        <small id="import-hint">Mở trang cũ, bấm “Sao chép mã” rồi dán vào đây. Tiến độ đang có không bị ghi đè.</small>
      </div>
      {error && <p className="form-error" id="import-error" role="alert">{error}. Kiểm tra đã dán đủ mã chưa.</p>}
      <button className="btn sm" type="submit" disabled={!code.trim()}><Icon name="upload" size={16} />Nhập dữ liệu</button>
    </form>
  );
}

export default function Settings() {
  const s = useStore(() => getSettings('student'));
  return (
    <div className="page narrow settings">
      <div className="page-h"><div><h1>Cài đặt</h1><p>Nhắc học, giao diện và thông báo trên thiết bị này.</p></div></div>
      <AccountCard />
      <section className="card">
        <div className="card-h"><h2>Nhắc học</h2></div>
        <SwitchRow title="Nhắc học mỗi ngày" hint="Chỉ nhắc khi hôm đó bạn chưa hoàn thành" checked={s.reminder} onChange={v => setSettings('student', { reminder: v })} />
        <label className={'set-row' + (s.reminder ? '' : ' off')}>
          <span className="t"><b>Giờ nhắc</b><small>Theo giờ Việt Nam</small></span>
          <input className="input time" type="time" value={s.reminderTime} disabled={!s.reminder} onChange={e => e.target.value && setSettings('student', { reminderTime: e.target.value })} />
        </label>
      </section>
      <section className="card"><ThemePicker /></section>
      <NotifyCard />
      <ImportBox />
    </div>
  );
}
