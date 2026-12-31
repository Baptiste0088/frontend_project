import logo from '../assets/pricing-logo.webp';

export default function AcademyLoader({ children }) {
  return (
    <div role="status" className="fixed inset-0 z-[100] grid place-items-center bg-white px-6">
      <div className="flex flex-col items-center gap-4">
        <img src={logo} alt="Global Coding Academy" width="180" height="180" />
        <div aria-hidden="true" className="h-1 w-[180px] overflow-hidden rounded-full bg-sky-100">
          <div className="h-full w-1/2 rounded-full bg-linear-to-r from-[#082f55] to-sky-500 motion-safe:animate-[academy-sweep_1.1s_ease-in-out_infinite_alternate]" />
        </div>
        <span className="text-center text-sm font-semibold text-[#082f55]">{children}</span>
      </div>
    </div>
  );
}
