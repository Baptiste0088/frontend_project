import { useEffect, useRef, useState } from 'react';
import AcademyLoader from './AcademyLoader';

let googleLibrary;
function loadGoogleIdentity() {
  if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id);
  if (!googleLibrary) {
    googleLibrary = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      const failed = () => {
        script.remove();
        googleLibrary = undefined;
        reject(new Error('Google sign-in could not load. Check your connection and try again.'));
      };
      script.onload = () => {
        const identity = window.google?.accounts?.id;
        if (identity) resolve(identity);
        else failed();
      };
      script.onerror = failed;
      document.head.append(script);
    });
  }
  return googleLibrary;
}

export default function GoogleLearnerButton({ mode, request, onAuthenticated }) {
  const container = useRef(null);
  const handleSession = useRef(onAuthenticated);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [enabled, setEnabled] = useState(false);
  useEffect(() => { handleSession.current = onAuthenticated; }, [onAuthenticated]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const target = container.current;
    async function render() {
      const config = await request('/api/enrollments/google/challenge', { method: 'POST', signal });
      if (signal.aborted || !config.enabled) return;
      setEnabled(true);
      const google = await loadGoogleIdentity();
      if (signal.aborted) return;
      let submitted = false;
      google.initialize({
        client_id: config.client_id,
        nonce: config.nonce,
        callback: async ({ credential }) => {
          if (signal.aborted || submitted) return;
          submitted = true;
          setBusy(true);
          try {
            const payload = await request('/api/enrollments/google', {
              method: 'POST', body: JSON.stringify({ credential, state: config.state }), signal,
            });
            if (!signal.aborted) handleSession.current(payload);
          } catch (failure) {
            if (!signal.aborted) setError(failure.message);
          } finally {
            if (!signal.aborted) setBusy(false);
          }
        },
      });
      google.renderButton(target, {
        type: 'standard', theme: 'outline', size: 'large', shape: 'rectangular',
        text: mode === 'login' ? 'signin_with' : mode === 'enroll' ? 'signup_with' : 'continue_with',
      });
    }
    render().catch((failure) => {
      if (!signal.aborted) setError(failure.message);
    });
    return () => { controller.abort(); target.replaceChildren(); };
  }, [attempt, mode, request]);

  return (
    <div className={enabled || error ? 'mx-auto mt-5 grid w-full max-w-md justify-items-center gap-2' : 'hidden'}>
      <div ref={container} hidden={Boolean(error) || busy} />
      {busy && <AcademyLoader>Signing in with Google…</AcademyLoader>}
      {error && <div className="text-center text-sm text-slate-700">
        <p role="alert">{error}</p>
        <button type="button" className="mt-1 font-bold text-blue-700" onClick={() => {
          setError(''); setAttempt(value => value + 1);
        }}>Try Google again</button>
      </div>}
    </div>
  );
}
