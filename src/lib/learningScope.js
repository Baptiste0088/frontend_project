import { useEffect, useState } from 'react';
import { learningRequest, previewKey } from './learning';

export function useAdminPreview(isAdmin) {
  const [paths, setPaths] = useState([]);
  const [error, setError] = useState('');
  const [selection, setSelection] = useState(() => (new URLSearchParams(location.search).get('preview') || '//').split('/'));
  useEffect(() => {
    if (!isAdmin) return;
    const controller = new AbortController();
    learningRequest('admin/curriculum', { signal: controller.signal }).then(data => {
      if (!controller.signal.aborted) { setPaths(data.paths); setError(''); }
    }).catch(err => { if (!controller.signal.aborted) setError(err.message); });
    return () => controller.abort();
  }, [isAdmin]);
  function choose(next) {
    setSelection(next);
    const url = new URL(location.href);
    url.searchParams.delete('language');
    url.searchParams.delete('page');
    if (next.every(Boolean)) url.searchParams.set('preview', next.join('/'));
    else url.searchParams.delete('preview');
    history.replaceState(null, '', url);
  }
  const path = isAdmin && paths.find(item => item.trade_id && previewKey(item) === selection.join('/'));
  return { paths, error, selection, choose, path };
}

export function usePracticeProgress(userKey, languageId = '') {
  const [state, setState] = useState(null);
  useEffect(() => {
    if (!userKey) return;
    const scopeKey = `${userKey}:${languageId || 'all'}`;
    let active = true;
    let request;
    function refresh() {
      request?.abort();
      request = new AbortController();
      const { signal } = request;
      const query = languageId ? `?${new URLSearchParams({ language_id: languageId })}` : '';
      learningRequest(`progress${query}`, { signal, requestOwner: userKey }).then(data => {
        if (active && !signal.aborted) setState({ scopeKey, data });
      }).catch(error => { if (active && !signal.aborted) setState({ scopeKey, error: error.message }); });
    }
    function storage(event) { if (event.key === 'gcaPracticeUpdated') refresh(); }
    refresh();
    window.addEventListener('focus', refresh);
    window.addEventListener('pageshow', refresh);
    window.addEventListener('storage', storage);
    return () => { active = false; request?.abort(); window.removeEventListener('focus', refresh);
      window.removeEventListener('pageshow', refresh); window.removeEventListener('storage', storage); };
  }, [userKey, languageId]);
  return state?.scopeKey === `${userKey}:${languageId || 'all'}` ? state : null;
}
