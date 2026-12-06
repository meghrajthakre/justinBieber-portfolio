type CloseButtonProps = {
  onClick: () => void
  label?: string
}

// Round close button with an SVG cross and a smooth hover effect.
export default function CloseButton({ onClick, label = 'Close music sheet' }: CloseButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="group sticky top-4 z-10 ml-auto mr-4 flex h-[52px] w-[52px] cursor-pointer items-center justify-center rounded-full bg-[var(--color-blue-dark)] text-[var(--color-cream)] transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 hover:bg-[var(--color-red)] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-red)] motion-reduce:transition-none motion-reduce:hover:scale-100"
    >
      <svg
        viewBox="0 0 24 24"
        className="h-[22px] w-[22px] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-90 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M5 5 19 19" />
        <path d="M19 5 5 19" />
      </svg>
    </button>
  )
}
