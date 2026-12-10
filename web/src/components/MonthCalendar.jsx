import Icon from './Icon.jsx';
import { monthGrid } from '../lib/dates.js';

const LABEL = { done: 'đã học', missed: 'bỏ buổi', rest: 'ngày nghỉ', pending: 'hôm nay, chưa xong', future: 'chưa tới', none: 'ngoài lộ trình' };

/** Month grid: green = studied, red ring = missed, dashed = rest day, blue ring = today. */
export default function MonthCalendar({ year, month0, statusOf, onPick, onPrev, onNext, canPrev, canNext, today }) {
  const grid = monthGrid(year, month0);
  return (
    <div className="mcal">
      <div className="mcal-head">
        <h2>Tháng {month0 + 1}/{year}</h2>
        <span className="inline">
          <button type="button" className="ibtn" aria-label="Tháng trước" disabled={!canPrev} onClick={onPrev}><Icon name="back" size={16} /></button>
          <button type="button" className="ibtn" aria-label="Tháng sau" disabled={!canNext} onClick={onNext}><Icon name="next" size={16} /></button>
        </span>
      </div>
      <div className="mcal-grid">
        {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(d => <span key={d} className="colh">{d}</span>)}
        {grid.flat().map((iso, i) => {
          if (!iso) return <span key={'x' + i} />;
          const s = statusOf(iso);
          const clickable = s !== 'future' && s !== 'none';
          const n = +iso.slice(8);
          return clickable
            ? <button key={iso} type="button" className={'mday ' + s + (iso === today ? ' today' : '')} aria-label={`Ngày ${n}: ${LABEL[s]}`} onClick={() => onPick(iso)}>{n}</button>
            : <span key={iso} className={'mday ' + s + (iso === today ? ' today' : '')} aria-label={`Ngày ${n}: ${LABEL[s]}`}>{n}</span>;
        })}
      </div>
      <div className="legend mkey">
        <span><i className="kd done" />Đã học</span><span><i className="kd missed" />Bỏ buổi</span><span><i className="kd rest" />Ngày nghỉ</span><span><i className="kd today" />Hôm nay</span>
      </div>
    </div>
  );
}
