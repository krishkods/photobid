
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
<<<<<<< HEAD
              photobid<span className="text-blue-500">.space</span>
=======
                        <Image src="/images/ratemycountry.png" alt="RateMyCountry.lol Logo" width={40} height={40} className="hidden sm:block rounded-2xl" />
              
              <span>
                RateMyCountry
                <span className="text-[#b82a50]">.lol</span>
              </span>
>>>>>>> 5d81d0083c73c812c01235d9c41f201224dedde8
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
<<<<<<< HEAD
                  <Link
                    href="/gallery"
                    className="transition hover:text-blue-500"
                  >
                    Explore Gallery
=======
                  <Link href="/#leaderboard" className="transition hover:text-[#b82a50]">
                    Leaderboard
>>>>>>> 5d81d0083c73c812c01235d9c41f201224dedde8
                  </Link>
                </li>
                <li>
<<<<<<< HEAD
                  <Link
                    href="/how-it-works"
                    className="transition hover:text-blue-500"
                  >
                    How It Works
                  </Link>
                </li>

                <li>
                  <Link
                    href="/guidelines"
                    className="transition hover:text-blue-500"
                  >
                    Community Guidelines
=======
                  <Link href="/#how-it-works" className="transition hover:text-[#b82a50]">
                    How it works
>>>>>>> 5d81d0083c73c812c01235d9c41f201224dedde8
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
<<<<<<< HEAD
                  <a
                    href="mailto:space.photobid@gmail.com"
                    className="transition hover:text-blue-500"
                  >
                    Contact Us
                  </a>
                </li>

                <li>
                  <a
                    href="https://x.com/krishkods"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-blue-500"
                  >
                    Follow on X
                  </a>
                </li>
              </ul>
            </div>

            {/* Legal */}
            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                Legal & Safety
              </h3>

              <ul className="mt-4 space-y-3 text-sm text-zinc-500 dark:text-zinc-400">
                <li>
                  <Link
                    href="/privacy"
                    className="transition hover:text-blue-500"
                  >
                    Privacy Policy
=======
                  <Link href="/privacy" className="transition hover:text-[#b82a50]">
                    Privacy
>>>>>>> 5d81d0083c73c812c01235d9c41f201224dedde8
                  </Link>
                </li>
                <li>
<<<<<<< HEAD
                  <Link
                    href="/terms"
                    className="transition hover:text-blue-500"
                  >
                    Terms of Service
                  </Link>
                </li>

                <li>
                  <Link
                    href="/guidelines"
                    className="transition hover:text-blue-500"
                  >
                    Community Guidelines
                  </Link>
                </li>

                <li>
                  <Link
                    href="/content-policy"
                    className="transition hover:text-blue-500"
                  >
                    Content Policy
                  </Link>
                </li>

                <li>
                  <Link
                    href="/report"
                    className="transition hover:text-blue-500"
                  >
                    Report Content
=======
                  <Link href="/terms" className="transition hover:text-[#b82a50]">
                    Terms
>>>>>>> 5d81d0083c73c812c01235d9c41f201224dedde8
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

<<<<<<< HEAD
        {/* Footer Bottom */}
       {/* Footer Bottom */}
<div className="flex flex-col items-center justify-between gap-5 text-center text-xs text-zinc-500 dark:text-zinc-400 sm:flex-row sm:text-left">
  <p>
    © {new Date().getFullYear()} Photobid.space All rights reserved.
  </p>

  <p>
    Questions or concerns?{" "}
    <a
      href="mailto:space.photobid@gmail.com"
      className="font-semibold text-zinc-900 transition hover:text-blue-500 dark:text-white"
    >
      space.photobid@gmail.com
    </a>
  </p>

  <div className="flex flex-wrap items-center justify-center gap-4">
    <span>
      Built by{" "}
      <a
        href="https://x.com/krishkods"
        target="_blank"
        rel="noopener noreferrer"
        className="text-[15px] font-bold text-zinc-900 transition hover:text-blue-500 dark:text-white"
      >
        @krishkods
      </a>
    </span>

    <a
      href="https://github.com/krishkhare049"
      target="_blank"
      rel="noopener noreferrer"
      className="font-bold transition hover:text-blue-500"
    >
      GitHub
    </a>
  </div>

  <p className="flex items-center gap-1.5">
    Made with <span className="text-blue-500">♥</span> for the internet
  </p>
</div>
=======
        </div>
>>>>>>> 5d81d0083c73c812c01235d9c41f201224dedde8
      </div>
    </footer>
  );
}
