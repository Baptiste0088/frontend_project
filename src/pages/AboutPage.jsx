import { Link } from 'react-router-dom';
import logo from '../assets/logo.jpeg';
import founderImage from '../assets/founder.png';
import ctoImage from '../assets/cto.jpg';
import SiteHeader from '../components/SiteHeader';

const currentYear = new Date().getFullYear();

const teamMembers = [
  {
    name: 'Alphonse Biziyaremye',
    title: 'Founder & Chief Executive Officer',
    image: founderImage,
    description: 'Leading the Academy’s mission to make practical digital education accessible to every learner.'
  },
  {
    name: 'Technology Leadership',
    title: 'Chief Technology Officer',
    image: ctoImage,
    description: 'Guiding the learning platform, engineering practice, and technology used throughout the Academy.'
  }
];

export default function AboutPage() {
  return <div className="min-h-screen bg-[#f4f8fb] text-slate-900">
    <SiteHeader activePage="about" />

    <main>
      <section className="bg-gradient-to-br from-[#061f38] via-[#082f55] to-[#0b71b9] px-4 py-14 text-white sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl"><p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-300">About the Academy</p>
          <h1 className="mt-3 max-w-4xl text-4xl font-black leading-tight tracking-tight sm:text-5xl">Practical digital skills for learning, work, and innovation.</h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-sky-100 sm:text-lg">Global Coding Academy helps learners build confidence through guided ICT lessons, real Office tasks, programming practice, and useful projects.</p>
        </div>
      </section>

      <section className="px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-8 rounded-3xl bg-white p-5 shadow-[0_18px_60px_rgba(8,47,85,0.08)] sm:p-8 lg:grid-cols-[minmax(280px,0.8fr)_1.2fr]">
          <img src={founderImage} alt="Alphonse Biziyaremye, Founder of Global Coding Academy" className="h-[380px] w-full rounded-2xl object-cover object-top sm:h-[500px]" />
          <div className="py-3 sm:p-4"><p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b71b9]">Message from the Founder</p>
            <h2 className="mt-2 text-3xl font-black text-[#082f55] sm:text-4xl">Learning technology should lead to something real.</h2>
            <blockquote className="mt-6 border-l-4 border-[#ffd700] pl-5 text-base leading-8 text-slate-600 sm:text-lg">
              “I founded Global Coding Academy to give learners a clear path from understanding a concept to using it confidently. Every lesson should include practice, every practice should build a useful skill, and every learner should have the support to keep moving forward. Our goal is to help people create opportunities for themselves, their workplaces, and their communities through technology.”
            </blockquote>
            <div className="mt-7"><strong className="block text-lg text-[#082f55]">Alphonse Biziyaremye</strong><span className="text-sm font-bold text-[#0b71b9]">Founder & CEO, Global Coding Academy</span></div>
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-6xl"><div className="mb-9 max-w-2xl"><p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b71b9]">Our team</p><h2 className="mt-2 text-3xl font-black text-[#082f55]">Leadership building the learning experience</h2><p className="mt-3 leading-7 text-slate-600">A team focused on practical teaching, accessible technology, and learning that connects with real work.</p></div>
          <div className="grid gap-6 md:grid-cols-2">{teamMembers.map(member => <article key={member.title} className="grid overflow-hidden rounded-3xl border border-slate-200 bg-[#f8fbfd] sm:grid-cols-[210px_1fr]">
            <img src={member.image} alt={`${member.name}, ${member.title}`} className="h-72 w-full object-cover object-top sm:h-full" />
            <div className="flex flex-col justify-center p-6"><h3 className="text-xl font-black text-[#082f55]">{member.name}</h3><p className="mt-1 text-sm font-black text-[#0b71b9]">{member.title}</p><p className="mt-4 text-sm leading-6 text-slate-600">{member.description}</p></div>
          </article>)}</div>
        </div>
      </section>

      <section className="px-4 py-12 sm:px-6 sm:py-16"><div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-3">
        {[['Learn by doing','Lessons combine clear explanations with real tasks and exercises.'],['Build useful skills','Learners practise Office, coding, web development, and software projects.'],['Grow with guidance','Progress, automated checks, and focused AI assistance help learners continue.']].map(([title,text]) => <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6"><h3 className="text-lg font-black text-[#082f55]">{title}</h3><p className="mt-3 text-sm leading-6 text-slate-600">{text}</p></article>)}
      </div></section>
    </main>

    <footer className="bg-[#082f55] px-4 py-10 text-white sm:px-6"><div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 sm:flex-row sm:items-center"><div className="flex items-center gap-3"><img src={logo} alt="Global Coding Academy" className="h-12 w-12 rounded-xl object-cover" /><div><strong className="block">Global Coding Academy Ltd</strong><span className="text-sm text-sky-200">Practical digital education from Rwanda.</span></div></div><nav className="flex flex-wrap gap-5 text-sm font-bold text-sky-100"><Link to="/">Home</Link><Link to="/services">Services</Link><Link to="/about">About</Link></nav></div><p className="mx-auto mt-8 max-w-6xl border-t border-white/15 pt-6 text-xs text-sky-300">© {currentYear} Global Coding Academy LTD. All rights reserved.</p></footer>
  </div>;
}
