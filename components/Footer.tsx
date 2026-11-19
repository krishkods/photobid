
import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-white px-6 py-10 dark:border-white/10 dark:bg-zinc-950 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-start">
          {/* Brand */}
          <div className="max-w-sm">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-zinc-900 dark:text-white"
            >
                        <Image src="/images/ratemycountry.png" alt="RateMyCountry.lol Logo" width={40} height={40} className="hidden sm:block rounded-2xl" />
              
              <span>
                RateMyCountry
                <span className="text-[#b82a50]">.lol</span>
              </span>
            </Link>

            <p className="mt-2 max-w-xs text-sm leading-6 text-zinc-500 dark:text-zinc-400">
              A global leaderboard where every vote counts.
              Represent your country and help it climb.
            </p>
          </div>

          {/* Navigation */}
          <div className="flex gap-16">
            <div>
              <h3 className="mb-3 text-xs font-semibold text-zinc-900 dark:text-white">
                Explore
              </h3>
              <ul className="space-y-2 text-sm text-zinc-500 dark:text-zinc-400">
                <li>
                  <Link href="/#leaderboard" className="transition hover:text-[#b82a50]">
                    Leaderboard
                  </Link>
                </li>
                <li>
                  <Link href="/#how-it-works" className="transition hover:text-[#b82a50]">
                    How it works
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-xs font-semibold text-zinc-900 dark:text-white">
                Legal
              </h3>
              <ul className="space-y-2 text-sm text-zinc-500 dark:text-zinc-400">
                <li>
                  <Link href="/privacy" className="transition hover:text-[#b82a50]">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="transition hover:text-[#b82a50]">
                    Terms
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-10 flex flex-col gap-3 border-t border-zinc-200 pt-5 text-xs text-zinc-500 dark:border-white/10 dark:text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} RateMyCountry. All rights reserved.
          </p>

        </div>
      </div>
    </footer>
  );
}
