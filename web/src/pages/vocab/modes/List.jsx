import Icon from '../../../components/Icon.jsx';
import { useSpeech } from '../../../hooks/useSpeech.js';
import { setCardStatus } from '../../../services/store.js';
import { enVi, ipaOf } from '../../../lib/vocab.js';
import { useVocab } from '../../../hooks/useVocab.js';
import { ST_LABEL, ST_CLS } from './shared.js';
import Example from '../Example.jsx';
import EmptyBox from './EmptyBox.jsx';

export default function List({ items, status, showFrom, empty }) {
  const { say } = useSpeech();
  const { data } = useVocab();
  if (!items.length) return <EmptyBox text={empty} />;
  return (
    <div className="card vlist">
      {items.map(it => {
        const [en, vi] = enVi(it), st = status[it.key] || 0;
        return (
          <div className="vitem" key={it.key}>
            <button className="sdot" type="button" aria-label={`Trạng thái: ${ST_LABEL[st]}. Bấm để đổi`} title={ST_LABEL[st] + ', bấm để đổi'}
              onClick={() => setCardStatus(it.key, (st + 1) % 3)}><i className={ST_CLS[st]} /></button>
            <div>
              <div className="t">{en}</div>
              {it.c[2] && <div className="ipa sm">{ipaOf(it)}</div>}
              {showFrom && data && <span className="from code">{data.setMap.get(it.sid) && data.setMap.get(it.sid).name}</span>}
            </div>
            <div className="m">{vi}<Example it={it} compact /></div>
            <div className="acts">
              <button className="ibtn" type="button" aria-label="Nghe tiếng Anh" title="Nghe tiếng Anh" onClick={() => say(en, 'en')}><Icon name="speaker" size={17} /></button>
              <button className="ibtn vi-btn" type="button" aria-label="Đọc tiếng Việt" title="Đọc tiếng Việt" onClick={() => say(vi, 'vi')}>VI</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
