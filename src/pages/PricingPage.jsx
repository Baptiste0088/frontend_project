import { useEffect, useState } from 'react';
import EnrollmentGate from '../components/EnrollmentGate';
import { API_BASE_URL } from '../lib/api';

const formatRwf = new Intl.NumberFormat('en-RW');

async function request(path, options = {}) {
  const token = localStorage.getItem('gcaAuthToken');
  const response = await fetch(API_BASE_URL + path, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.detail || payload.message || 'The subscription service is unavailable.');
  return payload;
}

export default function PricingPage() {
  const [plans, setPlans] = useState([]);
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyPlan, setBusyPlan] = useState('');
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [showLogin, setShowLogin] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadAccount() {
    if (!localStorage.getItem('gcaAuthToken')) return;
    setAccount(await request('/api/ai-subscriptions/me'));
  }

  useEffect(() => {
    const accountRequest = localStorage.getItem('gcaAuthToken') ? request('/api/ai-subscriptions/me') : Promise.resolve(null);
    Promise.all([request('/api/ai-subscriptions/plans'), accountRequest])
      .then(([result, currentAccount]) => { setPlans(result.plans || []); setAccount(currentAccount); })
      .catch(loadError => setError(loadError.message))
      .finally(() => setLoading(false));
  }, []);

  async function choosePlan(plan) {
    setMessage('');
    setError('');
    if (!localStorage.getItem('gcaAuthToken')) {
      setSelectedPlan(plan);
      setShowLogin(true);
      return;
    }
    setBusyPlan(plan.id);
    try {
      const result = await request('/api/ai-subscriptions/checkout', {
        method: 'POST', body: JSON.stringify({ plan_id: plan.id }),
      });
      setMessage(result.message);
      await loadAccount();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyPlan('');
    }
  }

  async function afterLogin() {
    setShowLogin(false);
    await loadAccount().catch(() => {});
    if (selectedPlan) await choosePlan(selectedPlan);
    setSelectedPlan(null);
  }

  return <main className="min-h-screen bg-[#f4f8fb] text-left text-slate-900">
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-8">
      <a href="/" className="flex items-center gap-3 text-[#082f55] no-underline"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#ffd700] text-xl font-black">G</span><span><b className="block">Global Coding Academy</b><small className="text-slate-500">AI assistance plans</small></span></a>
      <a href="/" className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold text-[#082f55] no-underline">Back to learning</a>
    </header>

    <section className="bg-gradient-to-br from-[#061f38] via-[#082f55] to-[#0b71b9] px-4 py-14 text-center text-white sm:py-20">
      <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-300">Learn without getting stuck</p>
      <h1 className="mx-auto mt-3 max-w-4xl text-4xl font-black tracking-tight sm:text-6xl">Choose more daily AI assistance</h1>
      <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-sky-100 sm:text-lg">Get focused error analysis, a short explanation, the smallest fix, and a relevant example for your practice.</p>
      {account && <div className="mx-auto mt-7 inline-flex flex-wrap justify-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-bold"><span>Today: {account.used_today}/{account.daily_request_limit} used</span><span className="text-cyan-200">{account.remaining_today} remaining</span></div>}
    </section>

    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      {message && <p role="status" className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 font-bold text-emerald-800">{message}</p>}
      {error && <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 font-bold text-red-700">{error}</p>}
      {loading ? <p className="py-16 text-center font-bold text-slate-500">Loading plans…</p> : <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {plans.map((plan, index) => {
          const current = account?.plan_id === plan.id;
          const pending = account?.pending_plan_id === plan.id;
          return <article key={plan.id} className={`relative flex min-h-[430px] flex-col rounded-3xl border bg-white p-7 shadow-[0_18px_60px_rgba(8,47,85,0.10)] ${index === 2 ? 'border-2 border-[#0b71b9]' : 'border-slate-200'}`}>
            {index === 2 && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#0b71b9] px-4 py-1 text-xs font-black uppercase tracking-wider text-white">Popular</span>}
            <p className="text-sm font-black uppercase tracking-wider text-[#0b71b9]">{plan.name}</p>
            <p className="mt-4"><strong className="text-4xl font-black text-[#082f55]">{formatRwf.format(plan.price_rwf)}</strong> <span className="font-bold text-slate-500">RWF/month</span></p>
            <div className="my-7 rounded-2xl bg-sky-50 p-5 text-center"><strong className="block text-5xl font-black text-[#0b71b9]">{plan.daily_request_limit}</strong><span className="text-sm font-bold text-slate-600">AI requests every day</span></div>
            <ul className="mb-7 flex-1 space-y-3 pl-0 text-sm font-semibold text-slate-600">{['Find the next code error', 'Explain why it is wrong', 'Show the smallest fix', 'Give a short relevant example'].map(item => <li key={item} className="flex gap-2"><span className="font-black text-emerald-600">✓</span><span>{item}</span></li>)}</ul>
            <button type="button" disabled={current || pending || busyPlan === plan.id} onClick={() => choosePlan(plan)} className="w-full rounded-xl bg-[#082f55] px-5 py-3.5 font-black text-white hover:bg-[#0b71b9] disabled:cursor-default disabled:bg-slate-200 disabled:text-slate-500">{current ? 'Current plan' : pending ? 'Plan selected' : busyPlan === plan.id ? 'Saving…' : 'Select plan'}</button>
          </article>;
        })}
      </div>}
      <p className="mt-8 text-center text-sm text-slate-500">Your selection is saved securely. Payment activation will be available when the Academy payment service is connected.</p>
    </section>
    {showLogin && <EnrollmentGate initialMode="login" onEnrolled={afterLogin} onClose={() => { setShowLogin(false); setSelectedPlan(null); }} />}
  </main>;
}
