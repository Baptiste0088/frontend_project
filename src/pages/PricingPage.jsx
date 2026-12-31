import { useEffect, useState } from 'react';
import EnrollmentGate from '../components/EnrollmentGate';
import { API_BASE_URL } from '../lib/api';

const formatRwf = new Intl.NumberFormat('en-RW');
const isPack = plan => plan?.billing_interval === 'one_time';
const confirmation = plan => isPack(plan)
  ? `${plan.quantity} extra AI requests added. They stay available until used.`
  : 'Your AI plan is active for one month.';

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
  const [packs, setPacks] = useState([]);
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyPlan, setBusyPlan] = useState('');
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [showLogin, setShowLogin] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [mobilephone, setMobilephone] = useState('');
  const [payment, setPayment] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadAccount() {
    if (!localStorage.getItem('gcaAuthToken')) return;
    const current = await request('/api/ai-subscriptions/me');
    setAccount(current);
    return current;
  }

  useEffect(() => {
    const accountRequest = localStorage.getItem('gcaAuthToken') ? request('/api/ai-subscriptions/me') : Promise.resolve(null);
    Promise.all([request('/api/ai-subscriptions/plans'), accountRequest])
      .then(([result, currentAccount]) => {
        setPlans((result.plans || []).filter(plan => plan.code !== 'ai-max'));
        setPacks(result.request_packs || []);
        setAccount(currentAccount);
      })
      .catch(loadError => setError(loadError.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const pending = payment || (account?.pending_pack && {
      subscriptionId: account.pending_pack.id, status: account.pending_pack.payment_status, pack: true,
    });
    if (!pending?.subscriptionId || !['processing', 'pending', 'unknown'].includes(pending.status)) return undefined;
    let cancelled = false;
    let timer;
    async function poll() {
      try {
        const result = await request('/api/ai-subscriptions/' + (pending.pack ? 'packs/' : 'payments/') + pending.subscriptionId);
        if (cancelled) return;
        const next = result.subscription;
        setPayment(current => current && { ...current, status: next.payment_status, message: next.payment_message || '' });
        if (next.payment_status === 'paid' || next.status === 'active') {
          setError('');
          setMessage('Payment confirmed. ' + confirmation(next));
          await loadAccount();
          return;
        } else if (next.payment_status === 'failed') {
          setError(next.payment_message || 'The Mobile Money payment failed. Check the number and try again.');
          await loadAccount();
          return;
        }
      } catch (requestError) { if (!cancelled) setError(requestError.message); }
      if (!cancelled) timer = setTimeout(poll, 5000);
    }
    timer = setTimeout(poll, payment ? 5000 : 1000);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [payment, account?.pending_pack]);

  async function choosePlan(plan, current = account) {
    setMessage('');
    setError('');
    if (!localStorage.getItem('gcaAuthToken')) {
      setSelectedPlan(plan);
      setShowLogin(true);
      return;
    }
    if (isPack(plan) && current?.pending_pack && current.pending_pack.quantity !== plan.quantity) {
      setError(`Finish the pending payment for ${current.pending_pack.quantity} extra requests first.`);
      return;
    }
    const pending = isPack(plan) ? current?.pending_pack :
      current?.pending_plan_id === plan.id && current?.payment_reference ?
        { ...current, id: current.pending_subscription_id } : null;
    let storedPhone = pending?.payment_phone || current?.phone_number || '';
    if (!storedPhone) {
      try { storedPhone = JSON.parse(localStorage.getItem('gcaUser') || 'null')?.phone_number || ''; }
      catch { storedPhone = ''; }
    }
    setSelectedPlan(plan);
    setMobilephone(storedPhone);
    setPayment(pending ? {
      subscriptionId: pending.id,
      pack: isPack(plan),
      status: pending.payment_status,
      total: Math.ceil(plan.price_rwf * 1.03),
      message: pending.payment_message || '',
    } : null);
    setShowPayment(true);
  }

  async function startPayment(event) {
    event.preventDefault();
    if (!selectedPlan) return;
    setBusyPlan(selectedPlan.id);
    setMessage(''); setError('');
    try {
      const result = await request('/api/ai-subscriptions/checkout', {
        method: 'POST', body: JSON.stringify({ plan_id: selectedPlan.id, mobilephone }),
      });
      const status = result.subscription.payment_status || 'pending';
      if (status === 'failed') setError(result.subscription.payment_message || 'Payment failed. Please try again.');
      else setMessage(status === 'paid' ? confirmation(selectedPlan) : result.message);
      setPayment({
        subscriptionId: result.subscription.id,
        pack: isPack(selectedPlan),
        status,
        total: result.collection_total_rwf || Math.ceil(selectedPlan.price_rwf * 1.03),
        message: result.subscription.payment_message || '',
      });
      await loadAccount();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyPlan('');
    }
  }

  async function afterLogin() {
    setShowLogin(false);
    const current = await loadAccount().catch(() => null);
    if (selectedPlan) await choosePlan(selectedPlan, current);
  }

  return <main className="min-h-screen bg-[#f4f8fb] text-left text-slate-900">
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-8">
      <a href="/" className="flex items-center gap-3 text-[#082f55] no-underline"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#ffd700] text-xl font-black">G</span><span><b className="block">Global Coding Academy</b><small className="text-slate-500">AI assistance plans</small></span></a>
      <a href="/" className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold text-[#082f55] no-underline">Back to learning</a>
    </header>

    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <h1 className="mb-6 text-2xl font-black text-[#082f55] sm:text-3xl">AI assistance pricing</h1>
      {message && <p role="status" className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 font-bold text-emerald-800">{message}</p>}
      {error && <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 font-bold text-red-700">{error}</p>}
      {packs.length > 0 && <section className="mb-9" aria-labelledby="pack-heading">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="pack-heading" className="text-xl font-black text-[#082f55]">One-time request packs</h2>
          {account && <p className="text-sm font-bold text-[#155739]">{account.remaining_today} daily requests left · {account.extra_remaining ?? 0} extra requests left</p>}
        </div>
        <p className="mt-2 text-sm leading-6 text-slate-600">Extra requests never expire. You use them only after your daily allowance runs out.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {packs.map(pack => {
            const pending = account?.pending_pack?.quantity === pack.quantity;
            return <article key={pack.id} className="rounded-2xl border border-sky-200 bg-white p-5 shadow-sm sm:p-6">
              <h3 className="text-lg font-bold text-[#0b71b9]">{pack.name}</h3>
              <p className="mt-2 text-2xl font-black text-[#082f55]">{formatRwf.format(pack.price_rwf)} RWF</p>
              <p className="mt-1 text-sm text-slate-500">{formatRwf.format(Math.ceil(pack.price_rwf * 1.03))} RWF including the 3% fee</p>
              <button type="button" disabled={!!busyPlan || (!!account?.pending_pack && !pending)} onClick={() => choosePlan(pack)} className="mt-4 w-full rounded-xl bg-[#0b71b9] px-5 py-3 text-sm font-bold text-white hover:bg-[#082f55] disabled:opacity-50">
                {pending ? 'Check payment' : `Buy ${pack.quantity} extra requests`}
              </button>
            </article>;
          })}
        </div>
      </section>}
      {!loading && <h2 className="mb-5 text-xl font-black text-[#082f55]">Monthly plans</h2>}
      {loading ? <p className="py-16 text-center font-bold text-slate-500">Loading plans…</p> : <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan, index) => {
          const current = account?.plan_id === plan.id;
          const pending = account?.pending_plan_id === plan.id;
          return <article key={plan.id} className={`relative flex min-h-[430px] flex-col rounded-3xl border bg-white p-7 shadow-[0_18px_60px_rgba(8,47,85,0.10)] ${index === 2 ? 'border-2 border-[#0b71b9]' : 'border-slate-200'}`}>
            {index === 2 && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#0b71b9] px-4 py-1 text-xs font-black uppercase tracking-wider text-white">Popular</span>}
            <p className="text-sm font-black uppercase tracking-wider text-[#0b71b9]">{plan.name}</p>
            <p className="mt-4 flex flex-wrap items-baseline gap-x-1"><strong className="text-3xl font-black text-[#082f55]">{formatRwf.format(plan.price_rwf)}</strong> <span className="text-sm font-bold text-slate-500">RWF/month</span></p>
            <div className="my-6 rounded-2xl bg-sky-50 p-4 text-center"><strong className="block text-4xl font-black text-[#0b71b9]">{plan.daily_request_limit}</strong><span className="text-sm font-bold text-slate-600">AI requests every day</span></div>
            <ul className="mb-7 flex-1 space-y-3 pl-0 text-sm font-semibold text-slate-600">{['Find the next code error', 'Explain why it is wrong', 'Show the smallest fix', 'Give a short relevant example'].map(item => <li key={item} className="flex gap-2"><span className="font-black text-emerald-600">✓</span><span>{item}</span></li>)}</ul>
            <button type="button" disabled={current || busyPlan === plan.id} onClick={() => choosePlan(plan)} className="w-full rounded-xl bg-[#082f55] px-5 py-3.5 font-black text-white hover:bg-[#0b71b9] disabled:cursor-default disabled:bg-slate-200 disabled:text-slate-500">{current ? 'Current plan' : pending ? 'Complete payment' : busyPlan === plan.id ? 'Opening…' : 'Select plan'}</button>
          </article>;
        })}
      </div>}
      <p className="mt-8 text-center text-sm text-slate-500">Plans activate automatically after your Mobile Money payment is confirmed.</p>
    </section>
    {showLogin && <EnrollmentGate initialMode="login" onEnrolled={afterLogin} onClose={() => { setShowLogin(false); setSelectedPlan(null); }} />}
    {showPayment && selectedPlan && <div className="fixed inset-0 z-[300] grid place-items-center overflow-y-auto bg-slate-950/70 p-4" role="dialog" aria-modal="true" aria-labelledby="payment-title">
      <section className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-[0.16em] text-[#0b71b9]">Mobile Money payment</p><h2 id="payment-title" className="mt-1 text-2xl font-black text-[#082f55]">Buy {selectedPlan.name}</h2></div><button type="button" aria-label="Close payment" disabled={!!busyPlan} onClick={() => { setShowPayment(false); setPayment(null); setSelectedPlan(null); setError(''); }} className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-xl font-black text-slate-600">×</button></div>
        <div className="my-5 grid grid-cols-3 gap-2 rounded-2xl bg-sky-50 p-3 text-center text-xs sm:text-sm"><div><span className="block text-slate-500">{isPack(selectedPlan) ? 'Pack' : 'Plan'}</span><strong>{formatRwf.format(selectedPlan.price_rwf)} RWF</strong></div><div><span className="block text-slate-500">Fee</span><strong>{formatRwf.format(Math.ceil(selectedPlan.price_rwf * .03))} RWF</strong></div><div><span className="block text-slate-500">You approve</span><strong className="text-[#0b71b9]">{formatRwf.format(payment?.total || Math.ceil(selectedPlan.price_rwf * 1.03))} RWF</strong></div></div>
        {error && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-bold text-red-700">{error}</p>}
        {payment && ['processing', 'pending', 'unknown'].includes(payment.status) ? <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-center"><span className="mx-auto mb-3 block h-9 w-9 animate-spin rounded-full border-4 border-amber-200 border-t-amber-600" /><p className="font-black text-amber-900">Approve the request on your phone</p><p className="mt-2 text-sm text-amber-800">Waiting for IVARA Mobile Money confirmation. This page checks automatically.</p>{payment.message && <p className="mt-2 text-xs text-amber-700">{payment.message}</p>}</div> : payment?.status === 'paid' ? <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center"><p className="text-3xl">✓</p><p className="font-black text-emerald-800">Payment confirmed</p><p className="mt-1 text-sm text-emerald-700">{confirmation(selectedPlan)}</p></div> : <form onSubmit={startPayment}><label className="block text-sm font-black text-slate-700">Mobile Money number<input autoFocus inputMode="tel" autoComplete="tel" value={mobilephone} onChange={event => setMobilephone(event.target.value)} placeholder="0788 123 456" required className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-base outline-none focus:border-[#0b71b9] focus:ring-4 focus:ring-sky-100" /></label><p className="mt-3 text-xs leading-5 text-slate-500">IVARA sends an approval request to this Rwanda Mobile Money number. You pay the listed price plus the 3% collection fee shown above.</p><button disabled={busyPlan === selectedPlan.id} className="mt-5 w-full rounded-xl bg-[#0b71b9] px-5 py-3.5 font-black text-white disabled:opacity-50">{busyPlan === selectedPlan.id ? 'Sending request…' : `Pay ${formatRwf.format(Math.ceil(selectedPlan.price_rwf * 1.03))} RWF`}</button></form>}
      </section>
    </div>}
  </main>;
}
