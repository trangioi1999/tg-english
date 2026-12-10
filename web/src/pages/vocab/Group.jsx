import { Link, useNavigate, useParams, Navigate } from 'react-router-dom';
import Icon from '../../components/Icon.jsx';
import SegBar from '../../components/SegBar.jsx';
import { useVocab } from '../../hooks/useVocab.js';
import { useStore } from '../../hooks/useStore.js';
import { getCardStatus } from '../../services/store.js';
import { counts, shuffle } from '../../lib/vocab.js';
import { VocabState } from './VocabHome.jsx';
import './vocab.css';

const fmt = n => n.toLocaleString('vi-VN');

export default function Group() {
  const { gid } = useParams();
  const { data, error } = useVocab();
  const status = useStore(getCardStatus);
  const navigate = useNavigate();
  if (!data) return <VocabState error={error} />;
  const g = data.groups.get(gid);
  if (!g) return <Navigate to="/vocab" replace />;
  const c = counts(g.items, status);
  const back = '/vocab/g/' + g.id;
  const session = (title, items) => navigate('/vocab/session', { state: { title, keys: items.map(it => it.key), back, backLabel: g.name } });
  const subs = new Map();
  for (const s of g.sets) { const k = g.sub ? g.sub(s.title) : ''; if (!subs.has(k)) subs.set(k, []); subs.get(k).push(s); }
  return (
    <div className="page mid">
      <Link className="crumb" to="/vocab"><Icon name="back" size={14} />Kho từ</Link>
      <div className="page-h">
        <div>
          <h1>{g.name}</h1>
          <p>{g.desc}. {g.sets.length} học phần, {fmt(g.items.length)} thẻ.</p>
        </div>
        <div className="right">
          <button className="btn ghost sm" type="button" disabled={!c[1]} onClick={() => session(g.name + ': thẻ đang học', shuffle(g.items.filter(x => status[x.key] === 1)))}>Ôn thẻ đang học ({fmt(c[1])})</button>
          <button className="btn sm" type="button" onClick={() => session(g.name + ': cả nhóm', g.items)}><Icon name="cards" size={16} />Học cả nhóm</button>
        </div>
      </div>
      <section className="card group-sum">
        <SegBar c={c} />
        <div className="legend">
          <span><i className="sw-dot k" />Đã thuộc <b>{fmt(c[2])}</b></span>
          <span><i className="sw-dot l" />Đang học <b>{fmt(c[1])}</b></span>
          <span><i className="sw-dot" />Chưa học <b>{fmt(c[0])}</b></span>
        </div>
      </section>
      {[...subs].sort((a, b) => a[0].localeCompare(b[0], 'vi', { numeric: true })).map(([k, list]) => (
        <section key={k || 'all'} className="card sets">
          {k && <div className="card-h"><h2>{k}</h2><span className="pill grey">{list.length}</span></div>}
          {list.map((s, i) => {
            const sc = counts(s.items, status);
            const p = Math.round((sc[2] / s.items.length) * 100);
            return (
              <Link key={s.id} className="row setrow" to={'/vocab/set/' + s.id}>
                <span className="logo idx" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <span className="txt"><b title={s.name}>{s.name}</b><small>{sc[2]}/{s.items.length} đã thuộc{sc[1] ? ` · ${sc[1]} đang học` : ''}</small></span>
                <span className="setbar hide-m"><SegBar c={sc} thin /></span>
                <span className={'pill ' + (p >= 100 ? 'green' : p > 0 ? 'blue' : 'grey')}>{p}%</span>
                <span className="go"><Icon name="arrowR" size={16} /></span>
              </Link>
            );
          })}
        </section>
      ))}
    </div>
  );
}
