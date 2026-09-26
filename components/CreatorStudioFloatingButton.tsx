"use client";

type CreatorStudioFloatingButtonProps = {
  onClick: () => void;
};

export default function CreatorStudioFloatingButton({
  onClick,
}: CreatorStudioFloatingButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open Creator Studio"
      title="Publish your post"
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-zinc-950 text-white shadow-2xl shadow-zinc-950/20 ring-1 ring-white/10 transition-all duration-300 hover:-translate-y-1 hover:scale-105 hover:bg-fuchsia-500 active:scale-95 sm:bottom-7 sm:right-7 sm:h-16 sm:w-16 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-6 w-6 sm:h-7 sm:w-7"
        aria-hidden="true"
      >
        <path
          d="M12 5V19M5 12H19"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

    </button>
  );
}