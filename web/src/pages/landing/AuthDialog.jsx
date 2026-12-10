import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Icon from '../../components/Icon.jsx';
import { useToast } from '../../components/Toast.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { safeNext } from '../../lib/roles.js';
import { SIGNUP_OPEN } from '../../brand.js';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function LoginForm() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async e => {
    e.preventDefault();
    if (!email.trim() || !password) { setError('Nhập email và mật khẩu'); return; }
    setBusy(true); setError('');
    try {
      const u = await login(email, password);
      navigate(safeNext(params.get('next'), u.role), { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="auth-email">Email</label>
        <input id="auth-email" className="input lg" type="email" autoComplete="username" inputMode="email" value={email} data-autofocus=""
          onChange={e => setEmail(e.target.value)} placeholder="ten@email.com" aria-invalid={error ? 'true' : undefined} aria-describedby={error ? 'auth-error' : undefined} />
      </div>
      <div className="field">
        <span className="auth-pw-label">
          <label htmlFor="auth-pw">Mật khẩu</label>
          <button type="button" className="link-btn auth-link" onClick={() => toast('Nhắn người quản lý để đặt lại mật khẩu.')}>Quên mật khẩu?</button>
        </span>
        <span className="pw">
          <input id="auth-pw" className="input lg" type={show ? 'text' : 'password'} autoComplete="current-password" value={password}
            onChange={e => setPassword(e.target.value)} aria-invalid={error ? 'true' : undefined} aria-describedby={error ? 'auth-error' : undefined} />
          <button type="button" className="ibtn" aria-label={show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} aria-pressed={show}
            onClick={() => setShow(s => !s)}><Icon name={show ? 'eyeOff' : 'eye'} size={18} /></button>
        </span>
      </div>
      {error && <p className="form-error" id="auth-error" role="alert">{error}. Kiểm tra lại rồi thử lần nữa.</p>}
      <button className="btn block" type="submit" disabled={busy}>{busy ? <><Icon name="sync" size={16} className="spin" />Đang đăng nhập…</> : 'Đăng nhập'}</button>
    </form>
  );
}

function SignupForm() {
  const locked = !SIGNUP_OPEN;
  return (
    <div className="auth-form">
      {locked && (
        <div className="note warn auth-locked" role="status">
          <Icon name="lock" size={18} />
          <span><b>Đăng ký chưa mở</b>Hiện app chỉ dành cho người được mời. Nếu bạn đã có tài khoản, hãy đăng nhập.</span>
        </div>
      )}
      <fieldset className="auth-fields" disabled={locked}>
        <label className="field">Tên của bạn<input className="input lg" type="text" autoComplete="name" /></label>
        <label className="field">Email<input className="input lg" type="email" autoComplete="email" inputMode="email" /></label>
        <label className="field">Mật khẩu (ít nhất 8 ký tự)<input className="input lg" type="password" autoComplete="new-password" /></label>
        <button className="btn block" type="button">Tạo tài khoản</button>
      </fieldset>
      <Link className="auth-switch" to="/login" replace data-autofocus="">Đã có tài khoản? Đăng nhập</Link>
    </div>
  );
}

export default function AuthDialog({ mode, opener }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const box = useRef(null);
  const qs = params.toString() ? '?' + params.toString() : '';
  const close = () => navigate('/', { replace: true });

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const back = opener && opener.current;
    return () => {
      document.body.style.overflow = prevOverflow;
      if (back && document.contains(back)) back.focus();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Esc closes from anywhere, even after a click on plain text moved focus to <body>.
  useEffect(() => {
    const onEsc = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onEsc);
    return () => document.removeEventListener('keydown', onEsc);
  }); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const first = box.current.querySelector('[data-autofocus]') || box.current.querySelector(FOCUSABLE);
    if (first) first.focus({ preventScroll: true });
  }, [mode]);

  const onKeyDown = e => {
    if (e.key !== 'Tab') return;
    const items = [...box.current.querySelectorAll(FOCUSABLE)].filter(el => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  const title = mode === 'login' ? 'Chào bạn quay lại' : 'Tạo tài khoản';
  const sub = mode === 'login' ? 'Đăng nhập xong, app tự mở đúng trang của bạn.' : 'Tài khoản mới là người học. Vai trò người kèm do người quản lý cấp.';

  return (
    <div className="auth-layer" onKeyDown={onKeyDown}>
      <div className="auth-backdrop" onClick={close} aria-hidden="true" />
      <div className="auth-box" role="dialog" aria-modal="true" aria-labelledby="auth-title" aria-describedby="auth-sub" ref={box}>
        <span className="auth-handle" aria-hidden="true" />
        <div className="auth-head">
          <span className="logo auth-logo" aria-hidden="true">T</span>
          <div className="grow">
            <h2 id="auth-title">{title}</h2>
            <p id="auth-sub">{sub}</p>
          </div>
          <button type="button" className="ibtn auth-close" aria-label="Đóng" onClick={close}><Icon name="close" size={18} /></button>
        </div>
        <nav className="seg auth-tabs" aria-label="Đăng nhập hoặc đăng ký">
          <Link to={'/login' + qs} replace className={mode === 'login' ? 'on' : ''} aria-current={mode === 'login' ? 'page' : undefined}>Đăng nhập</Link>
          <Link to={'/signup' + qs} replace className={mode === 'signup' ? 'on' : ''} aria-current={mode === 'signup' ? 'page' : undefined}>Đăng ký</Link>
        </nav>
        {mode === 'login' ? <LoginForm /> : <SignupForm />}
      </div>
    </div>
  );
}
