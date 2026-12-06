import Link from 'next/link';

const Logo = () => {
  return (
    <Link 
      href="/" 
      aria-label="Project Nigrani Home"
      className="group inline-block"
    >
      <div className="flex items-center gap-2.5 transition-all duration-200">
        {/* Emblem */}
        <div className="w-8 h-8 rounded-md bg-[#355C48] text-white flex items-center justify-center flex-shrink-0 shadow-sm transition-transform duration-200 group-hover:scale-105">
          <svg 
            className="w-4 h-4 text-[#F6F5F0]" 
            fill="currentColor" 
            viewBox="0 0 24 24"
          >
            <path d="M12 2L3 7v6c0 5.25 3.8 10.1 9 11.3C17.2 23.1 21 18.25 21 13V7L12 2z"/>
          </svg>
        </div>
        
        {/* Text Logo */}
        <div className="flex flex-col">
          <span className="text-base font-bold tracking-tight text-[var(--text-primary)] leading-tight font-serif">
            Project <span className="text-[#355C48] dark:text-[#4A7A61]">Nigrani</span>
          </span>
          <span className="text-[10px] font-semibold text-[var(--text-muted)] tracking-wider uppercase font-sans">
            Public Finance Portal
          </span>
        </div>
      </div>
    </Link>
  );
};

export default Logo;