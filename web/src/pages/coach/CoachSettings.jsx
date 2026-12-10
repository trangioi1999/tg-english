import NotifyCard from '../../components/NotifyCard.jsx';
import { ThemePicker } from '../../components/ThemeControls.jsx';
import { useStore } from '../../hooks/useStore.js';
import { getSettings, setSettings } from '../../services/store.js';
import { SwitchRow, AccountCard } from '../student/Settings.jsx';
import '../student/student.css';

export default function CoachSettings() {
  const s = useStore(() => getSettings('coach'));
  return (
    <div className="page narrow settings">
      <div className="page-h"><div><h1>Cài đặt</h1><p>Khi nào báo tin về người học, và giao diện trên thiết bị này.</p></div></div>
      <AccountCard />
      <section className="card">
        <div className="card-h"><h2>Báo tin</h2></div>
        <SwitchRow title="Báo khi người học hoàn thành" hint="Kèm ghi chú người học gửi" checked={s.notifyDone} onChange={v => setSettings('coach', { notifyDone: v })} />
        <SwitchRow title="Báo lúc 23:00 nếu hôm nay chưa học" hint="Chỉ báo vào ngày có bài trong lộ trình" checked={s.notifyMissed} onChange={v => setSettings('coach', { notifyMissed: v })} />
      </section>
      <section className="card"><ThemePicker /></section>
      <NotifyCard />
    </div>
  );
}
