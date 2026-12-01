import { useCallback } from 'react';
import { useToast } from '../components/Toast.jsx';
import { getPrefs } from '../services/store.js';
import { say as sayRaw, sayBoth as sayBothRaw, VI_HELP } from '../lib/speech.js';

const STUCK = 'Giọng đọc của trình duyệt đang bị treo. Thoát hẳn trình duyệt (trên Mac bấm Cmd+Q) rồi mở lại là nghe được.';

export function useSpeech() {
  const toast = useToast();
  const stuck = useCallback(() => toast(STUCK), [toast]);
  const say = useCallback((text, lang) => { if (!sayRaw(text, lang, getPrefs(), stuck)) toast(VI_HELP); }, [toast, stuck]);
  const sayBoth = useCallback(it => { if (!sayBothRaw(it, getPrefs(), stuck)) setTimeout(() => toast(VI_HELP), 300); }, [toast, stuck]);
  return { say, sayBoth };
}
