export default function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-label="NLens logo">
      <circle cx="28" cy="28" r="20" stroke="#0e7c7b" strokeWidth="5" fill="#0b1f3a" />
      <path
        d="M20 38V18l16 20V18"
        stroke="#ffffff"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path d="M43 43 L56 56" stroke="#0e7c7b" strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}
