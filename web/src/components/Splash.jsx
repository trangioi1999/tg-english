import { APP_NAME } from '../brand.js';

/** Shown while the app picks its backend and restores the session, or when that fails. */
export default function Splash({ error, onRetry }) {
  return (
    <div className="splash">
      <div className="splash-in">
        <span className="logo splash-logo" aria-hidden="true">T</span>
        <b>{APP_NAME}</b>
        {error ? (
          <div className="state-box err" role="alert">
            <h3>Không mở được app</h3>
            <p>{error}</p>
            <div className="acts"><button className="btn sm" type="button" onClick={onRetry}>Thử lại</button></div>
          </div>
        ) : <p className="sub inline" role="status"><span className="dot load" />Đang mở…</p>}
      </div>
    </div>
  );
}
