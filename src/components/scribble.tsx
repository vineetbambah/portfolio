// A hand-drawn underline that draws itself once on load.
export default function Scribble({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative inline-block">
      {children}
      <svg
        className="scribble absolute left-0 -bottom-2 w-full h-3 text-accent"
        viewBox="0 0 240 12"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path
          d="M3 8 C 40 3, 70 11, 110 6 S 180 2, 237 8"
          pathLength={1}
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
