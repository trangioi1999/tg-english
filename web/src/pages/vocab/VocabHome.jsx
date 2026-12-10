import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import Icon from '../../components/Icon.jsx';
import SegBar from '../../components/SegBar.jsx';
import { useVocab } from '../../hooks/useVocab.js';
import { useStore } from '../../hooks/useStore.js';
import { getCardStatus } from '../../services/store.js';
import { counts, shuffle } from '../../lib/vocab.js';
import './vocab.css';

const fmt = n => n.toLocaleString('vi-VN');
const TINT = ['blue', 'violet', 'orange', 'green'];
const initials = name => name.replace(/[^\p{L}\p{N} ]/gu, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();

/** In-page search for phones; the top bar has its own on wider screens. */
export function SearchBar({ initial = '', className = '' }) {
  const [q, setQ] = useState(initial);
  const navigate = useNavigate();
  return (
    <form className={'search page-search ' + className} role="search" onSubmit={e => { e.preventDefault(); if (q.trim()) navigate('/vocab/search?q=' + encodeURIComponent(q.trim())); }}>
      <Icon name="search" size={16} />
      <input type="search" enterKeyHint="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm từ hoặc nghĩa" aria-label="Tìm từ" />
    </form>
  );
}

/** Loading (skeleton shaped like the page) and error states for every vocab screen. */
export function VocabState({ error }) {
  if (error) {
    return (
      <div className="page narrow">
        <div className="state-box err" role="alert">
          <h3>Không tải được kho từ</h3>
          <p>Kiểm tra kết nối mạng rồi thử lại.</p>
          <div className="acts"><button className="btn sm" type="button" onClick={() => location.reload()}>Thử lại</button></div>
        </div>
      </div>
    );
  }
  return (
    <div className="page skel-page" role="status" aria-label="Đang tải kho từ">
      <span className="skel" style={{ width: 220, height: 28 }} />
      <span className="skel" style={{ width: '60%', height: 14 }} />
      <div className="card"><div className="skel-list">
        {[0, 1, 2, 3].map(i => <div key={i} className="skel-row"><span className="skel" style={{ width: 36, height: 36, borderRadius: 10 }} /><span className="skel" style={{ flex: 1, height: 14 }} /><span className="skel" style={{ width: 60, height: 14 }} /></div>)}
      </div></div>
    </div>
  );
}

export default function VocabHome() {
  const { data, error } = useVocab();
  const status = useStore(getCardStatus);
  const navigate = useNavigate();
  if (!data) return <VocabState error={error} />;
  const c = counts(data.all, status);
  const learning = data.all.filter(it => status[it.key] === 1);
  const fresh = data.all.filter(it => !status[it.key]);
  const session = (title, items) => navigate('/vocab/session', { state: { title, keys: items.map(it => it.key), back: '/vocab', backLabel: 'Kho từ' } });
  const pct = Math.round((c[2] / data.all.length) * 100);
  return (
    <div className="page vocab-home">
      <div className="page-h">
        <div><h1>Kho từ</h1><p>{data.groups.size} nhóm, {data.sets.length} học phần, {fmt(data.all.length)} thẻ của lớp TOEIC Online</p></div>
        <div className="right">
          <button className={'btn sm' + (learning.length ? ' ghost' : '')} type="button" disabled={!fresh.length} onClick={() => session('Học 20 thẻ mới', shuffle([...fresh]).slice(0, 20))}><Icon name="bolt" size={16} />Học 20 thẻ mới</button>
          {learning.length > 0 && <button className="btn sm" type="button" onClick={() => session('Ôn thẻ đang học', shuffle([...learning]).slice(0, 30))}><Icon name="cards" size={16} />Ôn {Math.min(30, learning.length)} thẻ đang học</button>}
        </div>
      </div>
      <SearchBar className="only-m" />

      <section className="card summary">
        <div className="card-h"><h2>Tiến độ cả kho</h2><span className="right pill green">{pct}% đã thuộc</span></div>
        <div className="tiles four flat">
          <div className="tile"><span className="tile-h"><i className="sw-dot k" />Đã thuộc</span><strong>{fmt(c[2])}</strong><small>thẻ</small></div>
          <div className="tile"><span className="tile-h"><i className="sw-dot l" />Đang học</span><strong>{fmt(c[1])}</strong><small>thẻ cần ôn lại</small></div>
          <div className="tile"><span className="tile-h"><i className="sw-dot" />Chưa học</span><strong>{fmt(c[0])}</strong><small>thẻ</small></div>
          <div className="tile"><span className="tile-h">Tổng</span><strong>{fmt(data.all.length)}</strong><small>{data.sets.length} học phần</small></div>
        </div>
        <SegBar c={c} />
      </section>

      <div className="section-h"><h2>Nhóm học phần</h2><span className="pill grey">{data.groups.size}</span></div>
      <div className="groups">
        {[...data.groups.values()].map((g, i) => {
          const gc = counts(g.items, status);
          const gp = Math.round((gc[2] / g.items.length) * 100);
          return (
            <Link key={g.id} className="gtile" to={'/vocab/g/' + g.id}>
              <span className="gtile-h">
                <span className={'glogo ' + TINT[i % TINT.length]} aria-hidden="true">{initials(g.name) || '#'}</span>
                <span className="txt"><b>{g.name}</b><small>{g.desc}</small></span>
                <Icon name="arrowR" size={16} className="go" />
              </span>
              <SegBar c={gc} thin />
              <span className="meta"><span>{g.sets.length} học phần · {fmt(g.items.length)} thẻ</span><span className={'pill ' + (gp >= 100 ? 'green' : gp > 0 ? 'blue' : 'grey')}>{gp}%</span></span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
