import { Link, Navigate, useParams } from 'react-router-dom';
import Icon from '../../components/Icon.jsx';
import PlanTasks from '../../components/PlanTasks.jsx';
import { KIND_PILL } from '../../components/kind.js';
import PartBars, { worstPart } from '../../components/PartBars.jsx';
import { useStore } from '../../hooks/useStore.js';
import { useVocab } from '../../hooks/useVocab.js';
import { useToday } from '../../hooks/useToday.js';
import { getCheckins, getPlanState, getActivity } from '../../services/store.js';
import { dayOf, KIND, shortTest } from '../../lib/plan.js';
import { dayStatus, dayProgress } from '../../lib/progress.js';
import { recallFor, recallPassed } from '../../lib/recall.js';
import { enVi } from '../../lib/vocab.js';
import { todayISO, dmy, weekdayName, timeHM, dm } from '../../lib/dates.js';
import './coach.css';

/** Score of the check on the previous study day's cards, and the words the learner got wrong. */
function RecallBox({ due, rec }) {
  const { data } = useVocab();
  const wrong = (rec && rec.wrong) || [];
  return (
    <section className="card stack tight">
      <div className="card-h">
        <h2>Kiểm tra bài cũ</h2>
        <span className={'right pill ' + (!rec ? 'grey' : recallPassed(rec) ? 'green' : 'red')}>{rec ? `${rec.right}/${rec.total}` : 'Chưa làm'}</span>
      </div>
      <p className="sub">
        {due.sets.map(x => x.name).join(', ')} của {weekdayName(due.from)} {dmy(due.from)}.{rec ? ` ${recallPassed(rec) ? 'Đạt' : 'Chưa đạt'}, làm ${rec.tries || 1} lần, giữ lần cao nhất.` : ''}
      </p>
      {wrong.length > 0 && (
        <ul className="recall-wrong" aria-label="Từ trả lời sai">
          {wrong.map(k => { const it = data && data.itemMap.get(k); if (!it) return null; const [en, vi] = enVi(it); return <li key={k}><b>{en}</b><span>{vi}</span></li>; })}
        </ul>
      )}
    </section>
  );
}

const STATUS = { done: 'Đã hoàn thành', missed: 'Bỏ buổi', rest: 'Ngày nghỉ, không bắt buộc', pending: 'Chưa hoàn thành', future: 'Chưa tới ngày', none: 'Ngoài lộ trình' };

export default function DayDetail() {
  const { date } = useParams();
  const checkins = useStore(getCheckins);
  const plan = useStore(getPlanState);
  const activity = useStore(getActivity);
  const today = useToday();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return <Navigate to="/coach" replace />;
  const day = dayOf(date), c = checkins[date], p = plan[date] || {};
  const prog = dayProgress(day, p);
  const s = dayStatus(date, { checkins, today });
  const cards = c ? c.cards : (activity[date] || []).length;
  const sum = +p.l > 0 && +p.r > 0 ? +p.l + +p.r : null;
  const worst = day && day.kind === 'test' ? worstPart(p.parts) : null;
  const sealCls = s === 'done' ? 'ok' : s === 'missed' ? 'bad' : 'open';
  return (
    <div className="page narrow coach">
      <Link className="crumb" to="/coach"><Icon name="back" size={14} />Tổng quan</Link>
      <div className="day-hero">
        <span className={'seal-lg ' + sealCls} aria-hidden="true">{s === 'done' ? <Icon name="check" size={24} strokeWidth={2.5} /> : s === 'missed' ? <Icon name="x" size={22} strokeWidth={2.25} /> : <Icon name="calendar" size={22} />}</span>
        <div className="tx">
          <span className="eyebrow">{weekdayName(date)}, {dmy(date)}</span>
          <h1 className="detail-title">{day ? (day.kind === 'test' ? 'Làm đề ' + shortTest(day.test) : day.title) : 'Ôn từ vựng'}</h1>
          <span className="inline">
            <span className={'pill ' + (s === 'done' ? (c.late ? 'amber' : 'green') : s === 'missed' ? 'red' : 'grey')}>{s === 'done' ? (c.late ? `Học bù ngày ${dm(c.late)} lúc ${timeHM(c.at)}` : `Hoàn thành lúc ${timeHM(c.at)}`) : STATUS[s]}</span>
            {day && day.kind !== 'off' && <span className={'pill ' + KIND_PILL[day.kind]}>{KIND[day.kind]}</span>}
          </span>
        </div>
      </div>
      <div className="tiles flat">
        {sum ? (
          <>
            <div className="tile accent"><span>Tổng điểm</span><strong>{sum}</strong><small>Nghe + Đọc</small></div>
            <div className="tile"><span>Nghe</span><strong>{p.l}</strong><small>Listening</small></div>
            <div className="tile"><span>Đọc</span><strong>{p.r}</strong><small>Reading</small></div>
          </>
        ) : (
          <>
            <div className="tile"><span>Thẻ đã ôn trong ngày</span><strong>{cards}</strong><small>thẻ</small></div>
            {day && day.kind !== 'off' && <div className="tile"><span>Việc trong lộ trình</span><strong>{prog.done}<small>/ {prog.total}</small></strong><small>{prog.done === prog.total ? 'đã làm hết' : 'việc đã làm'}</small></div>}
          </>
        )}
      </div>
      {c && c.note && <blockquote className="callout quote"><Icon name="note" size={20} /><span className="grow"><b>Người học ghi chú</b><span>{c.note}</span></span></blockquote>}
      {day && day.kind === 'test' && p.parts && (
        <section className="card stack">
          <div className="card-h"><h2>Đúng từng Part</h2></div>
          <PartBars parts={p.parts} />
          {worst && <div className="note err"><Icon name="target" size={16} />Part {worst.n} đúng thấp nhất: {worst.c}/{worst.t} câu.</div>}
        </section>
      )}
      {recallFor(date) && (p.recall || date <= today) && <RecallBox due={recallFor(date)} rec={p.recall} />}
      {day && day.kind !== 'off' && (
        <section className="card" style={{ paddingBottom: 8 }}>
          <div className="card-h"><h2>Việc trong lộ trình</h2><span className={'right pill ' + (prog.done === prog.total ? 'green' : 'grey')}>{prog.done}/{prog.total}</span></div>
          <PlanTasks day={day} entry={p} readOnly noLinks />
        </section>
      )}
      {sum && <div className="card kv-row"><span>Thẻ đã ôn trong ngày</span><b>{cards}</b></div>}
    </div>
  );
}
