import Link from "next/link";

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-zinc-200/70 bg-white/60 px-6 py-12 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-950/60 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          {/* Brand */}
          <div className="max-w-xs">
            <Link
              href="/"
              className="flex items-center gap-2 text-2xl font-black tracking-tight text-zinc-900 dark:text-white"
            >
              <span>🌍</span>
              <span>
                RateMyCountry<span className="text-fuchsia-500">.lol</span>
              </span>
            </Link>

            <p className="mt-4 text-xs leading-6 text-zinc-500 dark:text-zinc-400">
              The world&apos;s live country ranking platform. Vote for your nation and watch it climb the global leaderboard. Fixed $1.00 bid + $0.49 platform fee per vote.
            </p>
          </div>

          {/* Links */}
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-2 sm:gap-16">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white">
                Platform
              </h3>
              <ul className="mt-4 space-y-2.5 text-xs text-zinc-500 dark:text-zinc-400">
                <li>
                  <Link href="/#leaderboard" className="transition hover:text-fuchsia-500">
                    Global Leaderboard
                  </Link>
                </li>
                <li>
                  <Link href="/#how-it-works" className="transition hover:text-fuchsia-500">
                    How It Works
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white">
                Legal & Support
              </h3>
              <ul className="mt-4 space-y-2.5 text-xs text-zinc-500 dark:text-zinc-400">
                <li>
                  <Link href="/privacy" className="transition hover:text-fuchsia-500">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="transition hover:text-fuchsia-500">
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="my-8 h-px bg-zinc-200/70 dark:bg-white/10" />

        <div className="flex flex-col items-center justify-between gap-4 text-center text-xs text-zinc-500 dark:text-zinc-400 sm:flex-row sm:text-left">
          <p>© {new Date().getFullYear()} RateMyCountry. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            Made with <span className="text-fuchsia-500">♥</span> for countries around the globe
          </p>
        </div>
      </div>
    </footer>
  );
}