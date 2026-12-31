import { useEffect, useRef, useState } from 'react';
import EnrollmentGate from '../components/EnrollmentGate';
import pricingLogo from '../assets/pricing-logo.webp';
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
  const cardRow = useRef(null);

  function scrollCards(direction) {
    const row = cardRow.current;
    const card = row.firstElementChild;
    if (!card) return;
    const distance = card.getBoundingClientRect().width + parseFloat(getComputedStyle(row).columnGap);
    row.scrollBy({ left: direction * distance, behavior: 'smooth' });
  }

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
    setLoading(true);
    try {
      const current = await loadAccount();
      if (selectedPlan) await choosePlan(selectedPlan, current);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return (
    <main className="grid min-h-dvh place-items-center bg-white px-6">
      <div role="status" className="flex flex-col items-center gap-4">
        <img src={pricingLogo} alt="Global Coding Academy" width="180" height="180" />
        <div aria-hidden="true" className="h-1 w-[180px] overflow-hidden rounded-full bg-sky-100">
          <div className="h-full w-1/2 rounded-full bg-linear-to-r from-[#082f55] to-sky-500 motion-safe:animate-[pricing-sweep_1.1s_ease-in-out_infinite_alternate]" />
        </div>
        <span className="text-sm font-semibold text-[#082f55]">Loading plans…</span>
      </div>
    </main>
  );

  return <main className="min-h-screen bg-[#f4f8fb] text-left text-slate-900">
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-8">
      <a href="/" className="flex items-center gap-3 text-[#082f55] no-underline"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#ffd700] text-xl font-black">G</span><span><b className="block">Global Coding Academy</b><small className="text-slate-500">AI assistance plans</small></span></a>
      <a href="/" className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold text-[#082f55] no-underline">Back to learning</a>
    </header>

    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      {message && <p role="status" className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 font-bold text-emerald-800">{message}</p>}
      {error && <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 font-bold text-red-700">{error}</p>}
        <div className="mb-2 flex items-center justify-between gap-3 min-[1024px]:hidden">
          <span className="text-sm text-slate-600">Compare options</span>
          <div className="flex gap-2">
            {[-1, 1].map(direction => <button key={direction} type="button" aria-label={direction < 0 ? 'Previous option' : 'Next option'}
              onClick={() => scrollCards(direction)}
              className="grid size-10 place-items-center rounded-full border border-slate-300 bg-white text-xl text-[#082f55] hover:bg-sky-50">
              {direction < 0 ? '‹' : '›'}
            </button>)}
          </div>
        </div>
        <div ref={cardRow} role="region" aria-label="AI request packs and monthly plans" tabIndex={0}
          className="grid snap-x snap-mandatory auto-cols-[min(82vw,280px)] grid-flow-col grid-rows-[repeat(7,auto)] gap-x-3 overflow-x-auto overscroll-x-contain pt-1 pb-4 min-[1024px]:grid-cols-5 xl:gap-x-5">
          {[...packs, ...plans].map(plan => {
            const pack = isPack(plan);
            const current = !pack && account?.plan_id === plan.id;
            const pending = pack ? account?.pending_pack?.quantity === plan.quantity : account?.pending_plan_id === plan.id;
            const blocked = pack && account?.pending_pack && !pending;
            const popular = plan.code === 'ai-pro';
            const features = pack
              ? ['Never expires', 'Used after your daily requests run out']
              : ['Allowance resets daily', 'Active for one month'];
            return <article key={plan.id} className={`row-span-7 grid min-w-0 snap-start grid-cols-1 grid-rows-subgrid rounded-2xl border bg-white px-3 py-5 shadow-sm xl:px-5 ${popular ? 'border-[#0b71b9] ring-1 ring-inset ring-[#0b71b9]' : 'border-slate-200'}`}>
              <div className="flex min-h-6 items-center justify-between gap-1">
                <span className={`rounded-full px-2 py-1 text-[12px] font-bold ${pack ? 'bg-emerald-50 text-emerald-800' : 'bg-sky-50 text-[#0b619b]'}`}>{pack ? 'One-time' : 'Monthly'}</span>
                {popular && <span className="text-[12px] font-bold text-[#0b71b9]">Popular</span>}
              </div>
              <h2 className="mt-4 text-[16px] font-bold leading-snug text-[#082f55] xl:text-[18px]">{plan.name}</h2>
              <p className="mt-2 flex items-baseline gap-1 text-[#082f55]">
                <strong className="text-[26px] font-black tabular-nums xl:text-[30px]">{formatRwf.format(plan.price_rwf)}</strong>
                <span className="text-[13px] font-bold text-slate-600">RWF</span>
              </p>
              <p className="mt-1 text-[12px] leading-5 text-slate-600">{formatRwf.format(Math.ceil(plan.price_rwf * 1.03))} RWF including the 3% fee</p>
              <div className={`my-4 rounded-xl px-2 py-3 text-center ${pack ? 'bg-emerald-50 text-emerald-800' : 'bg-sky-50 text-[#0b619b]'}`}>
                <strong className="block text-[30px] leading-tight">{pack ? plan.quantity : plan.daily_request_limit}</strong>
                <span className="text-[13px] font-bold">{pack ? 'Extra requests' : 'Requests per day'}</span>
              </div>
              <ul className="mb-5 space-y-2 text-[14px] leading-5 text-slate-600">
                {features.map(item => <li key={item} className="flex gap-2"><span aria-hidden="true" className="font-bold text-emerald-600">✓</span>{item}</li>)}
              </ul>
              <button type="button" disabled={current || !!busyPlan || !!blocked} onClick={() => choosePlan(plan)}
                className={`min-h-12 w-full rounded-xl px-2 py-2 text-[14px] font-bold text-white disabled:cursor-default disabled:bg-slate-200 disabled:text-slate-500 ${pack ? 'bg-[#08765e] hover:bg-[#065943]' : 'bg-[#082f55] hover:bg-[#0b71b9]'}`}>
                {current ? 'Current plan' : pending ? (pack ? 'Check payment' : 'Complete payment') : pack ? `Buy ${plan.quantity} extra requests` : 'Select plan'}
              </button>
            </article>;
          })}
        </div>
        <p className="mt-3 text-center text-sm text-slate-600">Your purchase activates after Mobile Money confirmation.</p>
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
