/** Gabar's app icon (an answer sheet with the right answer checked), as `app/icon.svg`. */
export function BrandMark() {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden>
      <rect width="28" height="28" rx="8" fill="#f2f2f3" />
      <circle cx="9" cy="9" r="3" fill="#d1d1d6" />
      <circle cx="19" cy="9" r="3" fill="#d1d1d6" />
      <circle cx="9" cy="19" r="3" fill="#d1d1d6" />
      <circle cx="19" cy="19" r="3.2" fill="#0a0a0b" />
      <path
        d="M16.8 19L18.2 20.4L21.2 17.4"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
