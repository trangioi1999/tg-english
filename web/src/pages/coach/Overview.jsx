import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../../components/Icon.jsx';
import MonthCalendar from '../../components/MonthCalendar.jsx';
import ScoreChart from '../../components/ScoreChart.jsx';
import { useStore } from '../../hooks/useStore.js';
import { useToday } from '../../hooks/useToday.js';
import { getCheckins, getPlanState, getActivity, getCardStatus } from '../../services/store.js';
import { dayOf, DAYS, PLAN_START, PLAN_END, shortTest } from '../../lib/plan.js';
import { streak, dayStatus, planStats, isWorkDay, dayProgress, REQUIRED_CARDS } from '../../lib/progress.js';
import { todayISO, addDays, dmy, weekdayName, timeHM, dm } from '../../lib/dates.js';
import './coach.css';

const monthKey = iso => +iso.slice(0, 4) * 12 + (+iso.slice(5, 7) - 1);

export default function Overview() {
  const today = useToday();
  const checkins = useStore(getCheckins);
  const plan = useStore(getPlanState);
  const activity = useStore(getActivity);
  const status = useStore(getCardStatus);
  const navigate = useNavigate();
  const min = Math.min(monthKey(PLAN_START), monthKey(today)), max = Math.max(monthKey(PLAN_END), monthKey(today));
  const [m, setM] = useState(monthKey(today));
  const stats = useMemo(() => planStats(plan), [plan]);
  const statusOf = iso => dayStatus(iso, { checkins, today });

  const day = dayOf(today);
  const check = checkins[today];
  const cards = (activity[today] || []).length;
  const work = isWorkDay(day);
  const { done, total } = dayProgress(day, plan[today]);
  const frac = check ? 1 : work ? done / total : Math.min(1, cards / REQUIRED_CARDS);
  const st = streak(checkins, today);
  const past = DAYS.filter(d => d.date < today && isWorkDay(d));
  const pastDone = past.filter(d => checkins[d.date]).length;
  const known = Object.values(status).filter(v => v === 2).length;
  const pts = stats.points, last = pts[pts.length - 1], prev = pts[pts.length - 2];

  const feed = [];
  for (let d = check ? today : addDays(today, -1), i = 0; feed.length < 7 && i < 60; i++, d = addDays(d, -1)) {
    const s = statusOf(d);
    if (s === 'done' || s === 'missed') feed.push({ d, s });
    if (d < PLAN_START && !checkins[d] && i > 14) break;
  }

  return (
    <div className="page coach">
      <div className="page-h">
        <div><span className="eyebrow">{weekdayName(today)}, {dmy(today)}</span><h1>Tổng quan</h1><p>Người học đang đi tới đâu trong lộ trình TOEIC 700.</p></div>
      </div>
      <div className="coach-top">
        <Link className={'card hero-status' + (check ? ' done' : '')} to={'/coach/day/' + today}>
          <span className={'ring' + (check ? ' done' : '')} style={{ '--p': Math.round(frac * 100) + '%' }}>
            <span>{check ? <Icon name="check" size={26} strokeWidth={2.5} /> : work ? `${done}/${total}` : `${cards}`}</span>
          </span>
          <span className="tx">
            <span className={'pill ' + (check ? 'green' : 'amber')}>{check ? 'Đã hoàn thành' : 'Chưa hoàn thành'}</span>
            {check ? (
              <><b>Hôm nay người học đã hoàn thành lúc {timeHM(check.at)}</b><span>{check.note ? `“${check.note}”` : `${day ? day.title + '. ' : ''}Đã ôn ${check.cards} thẻ.`}</span></>
            ) : (
              <><b>Hôm nay người học chưa hoàn thành</b><span>{day && day.kind !== 'off' ? `${day.title}. ${work ? `Đã làm ${done}/${total} việc và ` : ''}` : ''}ôn {cards} thẻ.</span></>
            )}
          </span>
          <Icon name="arrowR" size={18} className="go" />
        </Link>
        <div className="tiles four flat stats4">
          <div className="tile"><span className="tile-h"><Icon name="flame" size={15} />Học liên tiếp</span><strong>{st}<small>ngày</small></strong><small>không bỏ buổi nào</small></div>
          <div className="tile"><span className="tile-h"><Icon name="checkCircle" size={15} />Buổi đã xong</span><strong>{past.length ? <>{pastDone}<small>/ {past.length}</small></> : 0}</strong><small>{past.length ? 'buổi đã hoàn thành' : 'lộ trình chưa bắt đầu'}</small></div>
          <div className="tile"><span className="tile-h"><Icon name="target" size={15} />Đề gần nhất</span><strong>{last ? last.v : <small>chưa có</small>}</strong>{last && prev ? <small className={last.v >= prev.v ? 'up' : 'down'}>{last.v >= prev.v ? `tăng ${last.v - prev.v}` : `giảm ${prev.v - last.v}`} điểm</small> : <small>điểm</small>}</div>
          <div className="tile"><span className="tile-h"><Icon name="cards" size={15} />Thẻ đã thuộc</span><strong>{known.toLocaleString('vi-VN')}</strong><small>thẻ từ</small></div>
        </div>
      </div>
      <div className="cols-2">
        <section className="card">
          <MonthCalendar year={Math.floor(m / 12)} month0={m % 12} today={today} statusOf={statusOf}
            onPick={iso => navigate('/coach/day/' + iso)} canPrev={m > min} canNext={m < max} onPrev={() => setM(m - 1)} onNext={() => setM(m + 1)} />
          <p className="fine" style={{ marginTop: 10 }}>Bấm vào một ngày để xem chi tiết</p>
        </section>
        <div className="stack">
          <section className="card">
            <div className="card-h"><h2>Điểm qua từng đề</h2><span className="right pill amber">Mục tiêu 700</span></div>
            {!pts.length && <p className="sub">Chưa có điểm đề nào.</p>}
            <ScoreChart points={pts} />
          </section>
          <section className="card feed">
            <div className="card-h"><h2>Gần đây</h2>{feed.length > 0 && <span className="pill grey">{feed.length}</span>}</div>
            {!feed.length && <div className="empty-box"><b>Chưa có ngày học nào</b><span>Khi người học bấm Hoàn thành, ngày đó sẽ hiện ở đây.</span></div>}
            {feed.map(({ d, s }) => {
              const c = checkins[d], dd = dayOf(d), p = plan[d] || {};
              const sum = dd && dd.kind === 'test' && +p.l > 0 && +p.r > 0 ? +p.l + +p.r : null;
              return (
                <Link key={d} className="row" to={'/coach/day/' + d}>
                  <span className={'logo ' + (s === 'done' ? 'ok' : 'bad')} aria-hidden="true"><Icon name={s === 'done' ? 'check' : 'x'} size={16} strokeWidth={2.25} /></span>
                  <span className="txt">
                    <b>{weekdayName(d)}, {dm(d)}</b>
                    <small>{s === 'done'
                      ? (c.note ? `“${c.note}”` : sum ? `Đề ${shortTest(dd.test)} được ${sum} điểm: Nghe ${p.l}, Đọc ${p.r}.` : `${c.planTitle || 'Ôn từ vựng'}. Ôn ${c.cards} thẻ.`)
                      : `Chưa ${dd ? dd.title.charAt(0).toLowerCase() + dd.title.slice(1) : 'học'}.`}</small>
                  </span>
                  <span className={'pill ' + (s === 'done' ? (c.late ? 'amber' : 'green') : 'red')}>{s === 'done' ? (c.late ? `Học bù ${dm(c.late)}` : timeHM(c.at)) : 'Bỏ buổi'}</span>
                  <span className="go"><Icon name="arrowR" size={16} /></span>
                </Link>
              );
            })}
          </section>
        </div>
      </div>
    </div>
  );
}
