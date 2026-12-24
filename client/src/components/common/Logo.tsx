/** Loom and rolled carpet mark of The Carpet Maker. Inherits the surrounding text color. */
export default function Logo({ className = "size-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={`shrink-0 ${className}`}
    >
      <path d="M6 12H58M6 12L56 21" />
      <path d="M56 21C44 24 34 25 22 20C12 16 6 22 8 29C10 35 19 36 23 31C26 27 22 23 17 24C14 25 13 28 15 29" />
      <path d="M19 36C30 30 43 29 57 31M6 36H58" />
      <path
        d="M14.25 40V59M49.75 40V59"
        strokeWidth="6.5"
        strokeLinecap="butt"
      />
    </svg>
  );
}
