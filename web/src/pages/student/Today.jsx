import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon.jsx';
import PlanTasks from '../../components/PlanTasks.jsx';
import { KIND_PILL, STATUS_LABEL } from '../../components/kind.js';
import { useToast } from '../../components/Toast.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useStore } from '../../hooks/useStore.js';
import { useToday } from '../../hooks/useToday.js';
import { getPlanState, getCheckins, getActivity, setPlanTask, completeDay, undoCheckin } from '../../services/store.js';
import { dayOf, KIND, PLAN_START, PLAN_END } from '../../lib/plan.js';
import { canComplete, streak, dayStatus, dayProgress, isWorkDay, canMakeUp, REQUIRED_CARDS } from '../../lib/progress.js';
import { todayISO, addDays, dm, dmy, weekdayName, daysBetween, timeHM } from '../../lib/dates.js';
import './student.css';

const SHORT = { 'Chủ nhật': 'CN', 'Thứ 2': 'T2', 'Thứ 3': 'T3', 'Thứ 4': 'T4', 'Thứ 5': 'T5', 'Thứ 6': 'T6', 'Thứ 7': 'T7' };
const greet = () => { const h = new Date().getHours(); return h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối'; };

export default function Today() {
  const { user } = useAuth();
  const today = useToday();
  const plan = useStore(getPlanState);
  const checkins = useStore(getCheckins);
  const activity = useStore(getActivity);
  const toast = useToast();
  const [note, setNote] = useState('');
  const day = dayOf(today);
  const entry = plan[today] || {};
  const cards = (activity[today] || []).length;
  const check = checkins[today];
  const can = canComplete({ day, planEntry: entry, cardsToday: cards });
  const work = isWorkDay(day);
  const { done, total } = dayProgress(day, entry);
  const progress = check ? 1 : work ? done / total : Math.min(1, cards / REQUIRED_CARDS);
  const pct = Math.round(progress * 100);
  const st = streak(checkins, today);
  const last7 = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  // Study days of the past week that were missed and can still be made up, newest first.
  const missed = last7.filter(d => canMakeUp(dayOf(d), checkins, today)).reverse();
  const hasTasks = day && day.kind !== 'off';

  let pills, title;
  if (day) {
    pills = [[KIND[day.kind], KIND_PILL[day.kind]]];
    if (day.kind !== 'off') pills.push(['Khoảng ' + day.hours, 'grey']);
    title = day.title;
  } else if (today < PLAN_START) { pills = [['Trước lộ trình', 'grey']]; title = `Còn ${daysBetween(today, PLAN_START)} ngày nữa là bắt đầu lộ trình`; }
  else { pills = [['Sau lộ trình', 'grey']]; title = today > PLAN_END ? 'Lộ trình đã xong. Ôn từ mỗi ngày để giữ phong độ.' : 'Ôn từ hôm nay'; }

  const finish = () => {
    const now = todayISO();
    if (now !== today) { window.dispatchEvent(new Event('focus')); toast('Đã sang ngày mới. Trang vừa được cập nhật, hãy kiểm tra lại rồi bấm Hoàn thành.'); return; }
    try { completeDay(now, { note }); setNote(''); toast('Đã hoàn thành hôm nay. Người kèm sẽ nhận được thông báo.'); }
    catch (e) { toast(e.message, { error: true }); }
  };

  const cardsLeft = Math.max(0, REQUIRED_CARDS - cards);
  const cardsCard = (
    <section className="card t-cards">
      <div className="card-h">
        <h2>Thẻ đã ôn hôm nay</h2>
        <span className="right count">{cards}<span className="muted"> / {REQUIRED_CARDS}</span></span>
      </div>
      <div className={'segs' + (cards >= REQUIRED_CARDS ? ' full' : '')} role="img" aria-label={`Đã ôn ${cards} trên ${REQUIRED_CARDS} thẻ`}>
        {Array.from({ length: REQUIRED_CARDS }, (_, i) => <i key={i} className={i < cards ? 'on' : ''} />)}
      </div>
      <p className="sub">{cardsLeft ? `Còn ${cardsLeft} thẻ nữa là đủ ${REQUIRED_CARDS} thẻ của hôm nay.` : 'Đã đủ thẻ của hôm nay. Ôn thêm càng tốt.'}</p>
      <Link className={'btn sm' + (cardsLeft ? '' : ' ghost')} to="/vocab"><Icon name="cards" size={16} />{cardsLeft ? `Ôn tiếp ${cardsLeft} thẻ` : 'Ôn thêm thẻ'}<Icon name="arrowR" size={15} className="go" /></Link>
    </section>
  );

  return (
    <div className="page today">
      <section className="card hero today-hero enter">
        <div className="hero-tx">
          <span className="eyebrow">{greet()}, {user.name} · {weekdayName(today)}, {dmy(today)}</span>
          <h1>{title}</h1>
          <div className="pills">{pills.map(([t, c]) => <span key={t} className={'pill ' + c}>{t}</span>)}</div>
        </div>
        <div className={'ring hero-ring' + (check ? ' done' : '')} style={{ '--p': pct + '%' }} role="img" aria-label={check ? 'Đã xong hôm nay' : `Đã xong ${pct}% hôm nay`}>
          <span>{check ? <Icon name="check" size={30} strokeWidth={2.5} /> : pct + '%'}</span>
        </div>
      </section>

      {missed.length > 0 && (
        <section className="note warn makeup-note" aria-label="Buổi chưa học">
          <Icon name="calendar" size={20} />
          <div className="grow">
            <b>{missed.length === 1 ? `Còn buổi ${weekdayName(missed[0])} ${dm(missed[0])} chưa xong` : `Còn ${missed.length} buổi trong tuần qua chưa xong`}</b>
            <span>Bận thì học bù sau cũng được: làm các việc và bài kiểm tra của ngày đó, rồi bấm Hoàn thành học bù.</span>
          </div>
          <span className="opts">
            {missed.map(d => <Link key={d} className="btn ghost sm" to={'/plan?day=' + d}>Học bù {weekdayName(d)} {dm(d)}</Link>)}
          </span>
        </section>
      )}

      <div className="tiles flat">
        <div className="tile">
          <span className="tile-h"><Icon name="flame" size={15} />Chuỗi ngày học</span>
          <strong>{st}<small>ngày</small></strong>
          <small>liên tiếp</small>
        </div>
        {hasTasks ? (
          <div className="tile">
            <span className="tile-h"><Icon name="checkCircle" size={15} />Việc hôm nay</span>
            <strong>{done}<small>/ {total}</small></strong>
            <small>{done >= total ? 'đã làm hết' : `còn ${total - done} việc`}</small>
          </div>
        ) : null}
        <div className="tile">
          <span className="tile-h"><Icon name="cards" size={15} />Thẻ đã ôn</span>
          <strong>{cards}<small>/ {REQUIRED_CARDS}</small></strong>
          <small>{cardsLeft ? `cần thêm ${cardsLeft}` : 'đã đủ'}</small>
        </div>
      </div>

      <div className="today-cols">
        <div className="stack">
          {hasTasks ? (
            <section className="card t-tasks">
              <div className="card-h"><h2>Việc hôm nay</h2><span className={'pill ' + (done >= total ? 'green' : 'grey')}>{done}/{total}</span></div>
              <PlanTasks day={day} entry={entry} onToggle={(i, v) => { if (todayISO() === today) setPlanTask(today, i, v); else { window.dispatchEvent(new Event('focus')); toast('Đã sang ngày mới. Trang vừa được cập nhật.'); } }} readOnly={!!check} />
            </section>
          ) : cardsCard}

          <section className="card t-finish" aria-live="polite">
            {check ? (
              <div className="finish done">
                <span className="seal" aria-hidden="true"><Icon name="check" size={22} strokeWidth={2.5} /></span>
                <div className="grow stack tight">
                  <div><b>Đã hoàn thành lúc {timeHM(check.at)}</b><p className="sub">Người kèm sẽ nhận được thông báo kèm ghi chú của bạn.</p></div>
                  {check.note && <blockquote className="sent-note">“{check.note}”</blockquote>}
                  <button type="button" className="btn ghost sm" style={{ alignSelf: 'flex-start' }} onClick={() => undoCheckin(today)}><Icon name="undo" size={15} />Hoàn tác</button>
                </div>
              </div>
            ) : (
              <>
                <div className="card-h"><h2>Hoàn thành hôm nay</h2></div>
                <div className="field">
                  <label htmlFor="today-note">Ghi chú cho người kèm</label>
                  <textarea id="today-note" className="input" rows={3} value={note} onChange={e => setNote(e.target.value)} placeholder="Hôm nay mình sai nhiều ở phần nào, có gì muốn hỏi người kèm…" />
                </div>
                <div className="finish">
                  <button type="button" className="btn" disabled={!can.ok} onClick={finish}><Icon name="checkCircle" size={18} />Hoàn thành hôm nay</button>
                  <span className={'finish-tx' + (can.ok ? ' ok' : '')}>{can.ok ? 'Đủ rồi. Bấm để báo người kèm là hôm nay bạn đã học xong.' : can.reason + '.'}</span>
                </div>
              </>
            )}
          </section>
        </div>

        <div className="stack">
          {hasTasks && cardsCard}
          <section className="card t-week" aria-label={`Chuỗi ${st} ngày học liên tiếp`}>
            <div className="card-h"><h2>7 ngày qua</h2><span className="right h-sub">{st} ngày liên tiếp</span></div>
            <div className="week7">
              {last7.map(d => {
                const s = dayStatus(d, { checkins, today });
                return (
                  <div key={d} className={'wd' + (d === today ? ' t' : '')} title={`${weekdayName(d)} ${dmy(d)}: ${STATUS_LABEL[s]}`}>
                    <span className="l">{SHORT[weekdayName(d)]}</span>
                    <span className={'c ' + s}>{s === 'done' && <Icon name="check" size={14} strokeWidth={2.5} />}</span>
                    <span className="d">{d.slice(8)}</span>
                  </div>
                );
              })}
            </div>
            <div className="legend">
              <span><i className="wk-lg done" />Đã học</span><span><i className="wk-lg missed" />Bỏ buổi</span><span><i className="wk-lg rest" />Ngày nghỉ</span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
