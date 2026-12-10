import { useEffect, useState } from 'react';
import Icon from './Icon.jsx';
import { authMode } from '../services/auth.js';

const supported = () => typeof window !== 'undefined' && 'Notification' in window;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

async function showTest() {
  const title = 'Đã bật thông báo nhắc học';
  const opts = { body: 'Bạn sẽ nhận thông báo trên thiết bị này.', icon: '/icon-192.png' };
  try {
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) { (await navigator.serviceWorker.ready).showNotification(title, opts); return; }
    new Notification(title, opts); // eslint-disable-line no-new
  } catch (e) { /* some mobile browsers only allow notifications from a service worker */ }
}

/** Firebase mode: save this device's push token so the Worker can reach it. */
async function register() {
  try { const fb = await import('../services/firebase.js'); return await fb.registerPush(); } catch (e) { return false; }
}

/** Device notification permission, push registration (Firebase mode) and the iPhone install guide. */
export default function NotifyCard() {
  const cloud = authMode() === 'firebase';
  const [perm, setPerm] = useState(() => (supported() ? Notification.permission : 'unsupported'));
  const [linked, setLinked] = useState(null); // Firebase mode: true when this device can receive pushes
  // Tokens rotate: refresh the saved one whenever settings open on a device that already allowed notifications.
  useEffect(() => { if (cloud && perm === 'granted') register().then(setLinked); }, [cloud, perm]);
  const ask = async () => {
    try { const p = await Notification.requestPermission(); setPerm(p); if (p === 'granted' && !cloud) showTest(); } catch (e) { setPerm('unsupported'); }
  };
  const text = {
    granted: ['green', 'Đã bật', 'Thiết bị này sẽ nhận thông báo nhắc học.'],
    denied: ['red', 'Đang chặn', 'Trình duyệt đang chặn thông báo của trang này.'],
    default: ['grey', 'Chưa bật', 'Bật để nhận nhắc học và tin từ người kèm trên thiết bị này.'],
    unsupported: ['grey', 'Chưa hỗ trợ', 'Trình duyệt này chưa hỗ trợ thông báo.'],
  }[perm];
  const ios = isIOS() && !standalone();
  return (
    <section className="card notify">
      <div className="card-h">
        <h2>Thông báo</h2>
        <span className={'pill ' + text[0]}>{text[1]}</span>
      </div>
      <p className="sub">{text[2]}</p>
      <div className="inline">
        {perm === 'default' && <button className="btn sm" type="button" onClick={ask}><Icon name="bell" size={16} />Bật thông báo</button>}
        {perm === 'granted' && <button className="btn ghost sm" type="button" onClick={showTest}>Gửi thử một thông báo</button>}
      </div>
      {cloud && perm === 'granted' && linked === false && <div className="note warn">Chưa nối được thông báo cho thiết bị này. Kiểm tra mạng rồi mở lại trang Cài đặt.</div>}
      {perm === 'denied' && <div className="note warn">Mở cài đặt trang web của trình duyệt, cho phép Thông báo, rồi tải lại trang.</div>}
      {(ios || perm === 'unsupported') && (
        <div className="callout guide">
          <Icon name="phone" size={20} />
          <div className="grow">
            <b>Dùng iPhone?</b>
            <ol>
              <li>Mở trang bằng Safari</li>
              <li>Bấm nút Chia sẻ, chọn "Thêm vào MH chính"</li>
              <li>Mở app từ màn hình chính rồi bấm Bật thông báo</li>
            </ol>
          </div>
        </div>
      )}
      <p className="fine">{cloud ? 'Thông báo được gửi tới mọi thiết bị đã bật ở đây.' : 'Bản thử nghiệm: thông báo tự động hằng ngày chạy khi app được nối Firebase.'}</p>
    </section>
  );
}
