export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-zinc-200/70 bg-white/60 px-6 py-12 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-950/60 lg:px-10">
      <div className="mx-auto max-w-7xl">
        {/* Footer Top */}
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          {/* Brand */}
          <div className="max-w-xs">
            <div className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white">
              photobid<span className="text-fuchsia-500">.space</span>
            </div>

            <p className="mt-4 text-sm leading-6 text-zinc-500 dark:text-zinc-900">
              A place to share your world, discover new perspectives, and
              connect with people who matter.
            </p>
          </div>

          {/* Links */}
          <div className="grid grid-cols-2 gap-12 sm:grid-cols-3 sm:gap-20">
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                Product
              </h3>

              <ul className="mt-4 space-y-3 text-sm text-zinc-500 dark:text-zinc-400">
                <li>
                  <a
                    href="#"
                    className="transition hover:text-fuchsia-500"
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="transition hover:text-fuchsia-500"
                  >
                    Explore
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="transition hover:text-fuchsia-500"
                  >
                    Community
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                Company
              </h3>

              <ul className="mt-4 space-y-3 text-sm text-zinc-500 dark:text-zinc-400">
                <li>
                  <a
                    href="#"
                    className="transition hover:text-fuchsia-500"
                  >
                    About
                  </a>
                </li>
                <li>
                  <a
                    href="#"
                    className="transition hover:text-fuchsia-500"
                  >
                    Contact
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                Legal
              </h3>

              <ul className="mt-4 space-y-3 text-sm text-zinc-500 dark:text-zinc-400">
                <li>
                  <a
                    href="/privacy"
                    className="transition hover:text-fuchsia-500"
                  >
                    Privacy
                  </a>
                </li>
                <li>
                  <a
                    href="/terms"
                    className="transition hover:text-fuchsia-500"
                  >
                    Terms
                  </a>
                </li>
                <li>
                  <a
                    href="/guidelines"
                    className="transition hover:text-fuchsia-500"
                  >
                    Guidelines
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="my-10 h-px bg-zinc-200/70 dark:bg-white/10" />

        {/* Footer Bottom */}
        <div className="flex flex-col items-center justify-between gap-5 text-center text-xs text-zinc-500 sm:flex-row sm:text-left text-zinc-900">
          <p>© {new Date().getFullYear()} Photobid. All rights reserved.</p>

          <div className="flex items-center  gap-3">

          <div className="">
            Built by <a
              href="https://x.com/krishkods"
              className="transition font-bold text-[16px] text-black hover:text-zinc-900 dark:hover:text-white"
            >@krishkods
            </a>

            </div>

            <a
              href="https://github.com/krishkhare049"
              className="transition font-bold hover:text-zinc-900 dark:hover:text-white"
            >
              GitHub
            </a>
          </div>

          <p className="flex items-center gap-1.5">
            Made with <span className="text-fuchsia-500">♥</span> for the
            internet
          </p>
        </div>
      </div>
    </footer>
  );
}