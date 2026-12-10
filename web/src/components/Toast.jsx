import { createContext, useCallback, useContext, useRef, useState } from 'react';
import Icon from './Icon.jsx';

const Ctx = createContext(() => {});
export const useToast = () => useContext(Ctx);

/** One toast at a time, bottom centre (above the tab bar on phones); `error: true` tints it red. */
export function ToastProvider({ children }) {
  const [t, setT] = useState(null);
  const timer = useRef();
  const n = useRef(0);
  const show = useCallback((m, opts = {}) => {
    n.current += 1;
    setT({ m, error: !!opts.error, id: n.current });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setT(null), Math.max(4200, String(m).length * 55));
  }, []);
  return (
    <Ctx.Provider value={show}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {t && <div key={t.id} className={'toast' + (t.error ? ' error' : '')}><Icon name={t.error ? 'x' : 'checkCircle'} size={16} />{t.m}</div>}
      </div>
    </Ctx.Provider>
  );
}
