// Kloudspot wordmark (simple SVG mark + text) used in the sidebar and on the login card
export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-1.5 text-white select-none" aria-label="Kloudspot">
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="currentColor" />
        <path d="M8 17.5V9.5a4 4 0 1 1 4 4" fill="none" stroke="#0e5b5b" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M11 9.5a1.5 1.5 0 1 1 1 1.4" fill="none" stroke="#0e5b5b" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      {!compact && <span className="text-[19px] font-semibold tracking-tight">kloudspot</span>}
    </span>
  );
}
