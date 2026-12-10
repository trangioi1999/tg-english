import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Icon from '../../components/Icon.jsx';
import ScoreChart from '../../components/ScoreChart.jsx';
import PlanTasks from '../../components/PlanTasks.jsx';
import PartBars, { worstPart } from '../../components/PartBars.jsx';
import { useToast } from '../../components/Toast.jsx';
import { KIND_PILL } from '../../components/kind.js';
import { useStore } from '../../hooks/useStore.js';
import { useToday } from '../../hooks/useToday.js';
import { getPlanState, getCheckins, getActivity, setPlanEntry, setPlanTask, replacePlanState, completeDay, undoCheckin } from '../../services/store.js';
import { DAYS, KIND, DOW, weeks, weekName, weekIndexOf, currentWeekIndex, testDay, shortTest, PLAN_START, cleanScore, dayOf } from '../../lib/plan.js';
import { planStats, isWorkDay, dayProgress, canComplete, canMakeUp } from '../../lib/progress.js';
import { todayISO, dm, daysBetween, timeHM } from '../../lib/dates.js';
import { decodeS4, mergeStudy4, bookmarkletHref, bookmarkletCode, SYNC_URL } from '../../lib/study4.js';
import './plan.css';

const COLS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function cellState(d, s, today) {
  if (s.done) return 'done';
  if (d.date === today) return 'today';
  if (d.date < today && isWorkDay(d)) return 'missed';
  return '';
}

/** Make-up ("học bù") for a past study day: same rule as Hoàn thành hôm nay, the coach is told it was made up late. */
function MakeUp({ d, s, check, cards, today }) {
  const toast = useToast();
  const [note, setNote] = useState('');
  if (check) {
    if (!check.late) return null;
    return (
      <div className="note ok makeup-done">
        <Icon name="checkCircle" size={18} />
        <span className="grow"><b>Đã học bù</b> ngày {dm(check.late)} lúc {timeHM(check.at)}.</span>
        <button type="button" className="btn ghost sm" onClick={() => undoCheckin(d.date)}><Icon name="undo" size={15} />Hoàn tác</button>
      </div>
    );
  }
  if (!canMakeUp(d, {}, today)) return null;
  const can = canComplete({ day: d, planEntry: s, cardsToday: cards });
  const submit = () => {
    try { completeDay(d.date, { note }); setNote(''); toast(`Đã học bù ngày ${dm(d.date)}. Người kèm sẽ nhận được thông báo.`); }
    catch (e) { toast(e.message, { error: true }); }
  };
  return (
    <div className="makeup">
      <div className="inline"><span className="pill amber">Học bù</span><b>Học bù buổi này</b></div>
      <span className="sub">{can.ok ? 'Đủ rồi. Bấm để báo người kèm là bạn đã học bù ngày này.' : can.reason.replace(' hôm nay', '') + '. Làm xong các việc ở trên rồi bấm Hoàn thành học bù.'}</span>
      <input className="input" value={note} onChange={e => setNote(e.target.value)} placeholder="Ghi chú cho người kèm (không bắt buộc)" aria-label={'Ghi chú học bù ' + dm(d.date)} />
      <button type="button" className="btn sm" disabled={!can.ok} onClick={submit}><Icon name="checkCircle" size={16} />Hoàn thành học bù</button>
    </div>
  );
}

function DayCard({ d, s, check, cards, today, open, onToggle }) {
  const isTest = d.kind === 'test';
  const sum = +s.l > 0 && +s.r > 0 ? +s.l + +s.r : null;
  const src = d.tid ? testDay(d.tid) : null;
  const parts = src ? (getPlanState()[src.date] || {}).parts : null;
  const want = d.kind === 'fixr' ? [5, 6, 7] : d.kind === 'fixl' ? [1, 2, 3, 4] : [1, 2, 3, 4, 5, 6, 7];
  const worst = d.kind !== 'test' ? worstPart(parts, want) : null;
  const { done, total } = dayProgress(d, s);
  const score = (k, v) => setPlanEntry(d.date, { [k]: cleanScore(v) });
  return (
    <article id={'d-' + d.date} className={`day k-${d.kind}${s.done ? ' done' : ''}${d.date === today ? ' is-today' : ''}`}>
      <button type="button" className="day-row" aria-expanded={open} onClick={onToggle}>
        <span className="b" aria-hidden="true">{s.done && d.kind !== 'off' && <Icon name="check" size={14} strokeWidth={2.5} />}</span>
        <span className="tt">
          <b>{d.title}</b>
          <span className="meta-l">
            <span className="day-date">{d.date === today ? 'Hôm nay' : DOW[d.dow]}, {dm(d.date)}</span>
            {d.kind !== 'off' && <span className={'pill ' + KIND_PILL[d.kind]}>{KIND[d.kind]}</span>}
            {d.kind !== 'off' && <span className="time">{d.hours}</span>}
            {!s.done && done > 0 && d.kind !== 'off' && <span className="time">Đã làm {done}/{total}</span>}
          </span>
        </span>
        {sum ? <span className="score">{sum}</span> : s.done ? <span className="pill green">Xong</span> : (d.date < today && isWorkDay(d)) ? <span className="pill red">Bỏ lỡ</span> : null}
        <Icon name="next" size={16} className="chev" />
      </button>
      {open && (
        <div className="day-body">
          <PlanTasks day={d} entry={s} onToggle={(i, v) => setPlanTask(d.date, i, v)} />
          {d.kind !== 'off' && (
            <div className="day-meta">
              <button type="button" className="btn ghost sm" onClick={() => setPlanEntry(d.date, { done: !s.done })}>
                {s.done ? 'Bỏ đánh dấu xong' : 'Đánh dấu xong cả ngày'}
              </button>
            </div>
          )}
          <MakeUp d={d} s={s} check={check} cards={cards} today={today} />
          {isTest && (
            <div className="scores">
              <label>Nghe<input className="input" inputMode="numeric" maxLength={3} placeholder="—" value={s.l || ''} onChange={e => score('l', e.target.value)} aria-label={'Điểm Nghe ' + dm(d.date)} /></label>
              <label>Đọc<input className="input" inputMode="numeric" maxLength={3} placeholder="—" value={s.r || ''} onChange={e => score('r', e.target.value)} aria-label={'Điểm Đọc ' + dm(d.date)} /></label>
              {sum && <span className="sum">= {sum}</span>}
            </div>
          )}
          {d.tid && <PartBars parts={parts} want={want} markWorst={d.kind !== 'test'} />}
          {worst && <div className="note err"><Icon name="target" size={16} />Ưu tiên Part {worst.n}: mới đúng {Math.round(worst.pc * 100)}%.</div>}
          {d.tid && !parts && d.kind !== 'test' && <p className="sub">Chưa có điểm từng Part của đề này. Đồng bộ từ study4 để biết Part nào sai nhiều nhất.</p>}
          {d.note && d.note !== 'Điểm đầu vào' && d.kind !== 'off' && <div className="note warn">{d.note}</div>}
        </div>
      )}
    </article>
  );
}

function Study4Sync() {
  const toast = useToast();
  const ref = useRef();
  useEffect(() => { if (ref.current) ref.current.setAttribute('href', bookmarkletHref(SYNC_URL)); }, []);
  const copy = async () => {
    try { await navigator.clipboard.writeText('javascript:' + bookmarkletCode(SYNC_URL)); toast('Đã sao chép. Tạo dấu trang mới trong Chrome, dán mã này vào ô URL.'); }
    catch (e) { toast('Trình duyệt không cho sao chép ở đây. Hãy kéo nút Đồng bộ TOEIC lên thanh dấu trang.', { error: true }); }
  };
  return (
    <section className="card sync">
      <div className="card-h"><h2>Đồng bộ điểm từ study4</h2><span className="pill violet">Tự động điền điểm</span></div>
      <ol className="steps">
        <li>Trên máy tính, kéo nút Đồng bộ TOEIC lên thanh dấu trang của Chrome. Chỉ cần làm một lần.</li>
        <li>Làm đề trên study4 ở chế độ Làm full test và nộp bài.</li>
        <li>Ở trang bất kỳ của study4 (đã đăng nhập), bấm dấu trang đó. App mở ra với điểm Nghe, Đọc và số câu đúng từng Part đã điền sẵn.</li>
      </ol>
      <div className="inline">
        <a ref={ref} className="btn violet sm bm bm-desktop" href="#/plan" onClick={e => { e.preventDefault(); toast('Kéo nút này lên thanh dấu trang, đừng bấm ở đây.'); }}><Icon name="sync" size={16} />Đồng bộ TOEIC</a>
        <button className="btn ghost sm" type="button" onClick={copy}><Icon name="copy" size={15} />Sao chép mã dấu trang</button>
        <a className="btn ghost sm" href="https://study4.com/tests/toeic/" target="_blank" rel="noopener noreferrer"><Icon name="external" size={15} />Mở study4</a>
      </div>
    </section>
  );
}

export default function Plan() {
  const state = useStore(getPlanState);
  const checkins = useStore(getCheckins);
  const activity = useStore(getActivity);
  const today = useToday();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // ?day=YYYY-MM-DD opens that day (links from Hôm nay and back from a make-up check).
  const [linked] = useState(() => { const q = params.get('day'); return q && dayOf(q) ? q : null; });
  const [sel, setSel] = useState(() => (linked ? weekIndexOf(linked) : currentWeekIndex(today)));
  const [openDay, setOpenDay] = useState(linked || today);
  const stats = useMemo(() => planStats(state), [state]);
  const w = weeks[sel];

  useEffect(() => {
    if (!linked) return;
    navigate('/plan', { replace: true });
    setTimeout(() => { const el = document.getElementById('d-' + linked); if (el) el.scrollIntoView({ block: 'center' }); }, 80);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const p = params.get('s4');
    if (!p) return;
    navigate('/plan', { replace: true });
    const list = decodeS4(p);
    if (!list) { toast('Dữ liệu đồng bộ bị lỗi. Bấm lại dấu trang khi đang mở study4.', { error: true }); return; }
    const r = mergeStudy4(getPlanState(), list);
    replacePlanState(r.state);
    toast(r.ok.length ? `Đã đồng bộ ${r.ok.length} đề: ${r.ok.join(', ')}.` + (r.skip ? ` Bỏ qua ${r.skip} đề không có trong lộ trình.` : '')
      : `Chưa có đề nào trong lộ trình được làm trên study4. Bỏ qua ${r.skip} đề khác.`);
    if (r.firstDate) {
      setSel(weekIndexOf(r.firstDate)); setOpenDay(r.firstDate);
      setTimeout(() => { const el = document.getElementById('d-' + r.firstDate); if (el) el.scrollIntoView({ block: 'center' }); }, 80);
    }
  }, [params]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = d => {
    setSel(weekIndexOf(d.date)); setOpenDay(d.date);
    setTimeout(() => { const el = document.getElementById('d-' + d.date); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 60);
  };
  const lead = today < PLAN_START ? `Còn ${daysBetween(today, PLAN_START)} ngày nữa là bắt đầu.` : '';
  const doneInWeek = w.days.filter(d => (state[d.date] || {}).done).length;

  return (
    <div className="page plan">
      <div className="page-h">
        <div>
          <h1>Lộ trình TOEIC 700</h1>
          <p>23/11/2026 đến 07/03/2027, dự phòng tới 14/03. Làm đề, chữa Reading, chữa Listening, lặp lại. {lead}</p>
        </div>
      </div>
      <div className="tiles flat">
        <div className="tile"><span className="tile-h"><Icon name="checkCircle" size={15} />Buổi đã xong</span><strong>{stats.done}<small>/ {stats.work}</small></strong><small>buổi học trong lộ trình</small></div>
        <div className="tile"><span className="tile-h"><Icon name="note" size={15} />Đề đã làm</span><strong>{stats.testsDone}<small>/ {stats.tests}</small></strong><small>đề full test</small></div>
        <div className="tile"><span className="tile-h"><Icon name="target" size={15} />Điểm cao nhất</span><strong>{stats.best || <small>chưa có</small>}</strong><small>mục tiêu 700</small></div>
      </div>
      <div className="plan-grid">
        <section className="card week plan-week" aria-live="polite">
          <div className="card-h week-head">
            <div className="grow">
              <h2>{weekName(w)}</h2>
              <p className="sub">{dm(w.days[0].date)} – {dm(w.days[w.days.length - 1].date)}, {w.days[0].phase.toLowerCase()}, xong {doneInWeek}/{w.days.length} ngày</p>
            </div>
            {sel !== currentWeekIndex(today) && <button type="button" className="btn ghost sm" onClick={() => setSel(currentWeekIndex(today))}>Về tuần này</button>}
            <span className="inline nav-btns">
              <button type="button" className="iconbtn round" aria-label="Tuần trước" disabled={sel === 0} onClick={() => setSel(sel - 1)}><Icon name="back" size={16} /></button>
              <button type="button" className="iconbtn round" aria-label="Tuần sau" disabled={sel === weeks.length - 1} onClick={() => setSel(sel + 1)}><Icon name="next" size={16} /></button>
            </span>
          </div>
          <div className="days">
            {w.days.map(d => (
              <DayCard key={d.date} d={d} s={state[d.date] || {}} check={checkins[d.date]} cards={(activity[d.date] || []).length} today={today} open={openDay === d.date} onToggle={() => setOpenDay(o => (o === d.date ? null : d.date))} />
            ))}
          </div>
        </section>
        <section className="card plan-sheet">
          <div className="card-h"><h2>Phiếu {DAYS.length} ngày</h2><span className="right h-sub">bấm một ô để mở</span></div>
          <div className="omr-sheet">
            <span />
            {COLS.map(c => <span key={c} className="colh">{c}</span>)}
            {weeks.map((wk, wi) => (
              <WeekRow key={wk.key} wk={wk} sel={wi === sel} state={state} today={today} onPickWeek={() => setSel(wi)} onPick={pick} />
            ))}
          </div>
          <div className="legend key">
            <span className="k-test"><i />Làm đề</span><span className="k-fixr"><i />Chữa Reading</span><span className="k-fixl"><i />Chữa Listening</span>
            <span className="k-review"><i />Chủ nhật ôn tập</span><span><i className="ring-k miss" />Bỏ lỡ</span><span><i className="ring-k" />Chưa tới</span>
          </div>
        </section>
        <section className="card plan-score">
          <div className="card-h"><h2>Điểm qua từng đề</h2><span className="right pill amber">Mục tiêu 700</span></div>
          {!stats.points.length && <p className="sub" style={{ marginBottom: 6 }}>Nhập điểm Nghe và Đọc sau mỗi đề, đường điểm sẽ hiện ở đây.</p>}
          <ScoreChart points={stats.points} width={760} />
        </section>
        <Study4Sync />
      </div>
    </div>
  );
}

function WeekRow({ wk, sel, state, today, onPickWeek, onPick }) {
  const byDow = Object.fromEntries(wk.days.map(d => [d.dow, d]));
  return (
    <>
      <button type="button" className={'wk' + (sel ? ' sel' : '')} onClick={onPickWeek}>{weekName(wk)}</button>
      {COLS.map(c => {
        const d = byDow[c];
        if (!d) return <span key={c} />;
        const st = cellState(d, state[d.date] || {}, today);
        return (
          <button key={c} type="button" className={`cell k-${d.kind} ${st}`} onClick={() => onPick(d)}
            aria-label={`${DOW[d.dow]} ${dm(d.date)}: ${d.title}${st === 'done' ? ', đã xong' : st === 'missed' ? ', bỏ lỡ' : ''}`}><i /></button>
        );
      })}
    </>
  );
}
