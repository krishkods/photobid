import Link from "next/link";

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-zinc-200/70 bg-white/60 px-6 py-12 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-950/60 lg:px-10">
      <div className="mx-auto max-w-7xl">
        {/* Footer Top */}
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          {/* Brand */}
          <div className="max-w-xs">
            <Link
              href="/"
              className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white"
            >
              photobid<span className="text-fuchsia-500">.space</span>
            </Link>

            <p className="mt-4 text-sm leading-6 text-zinc-500 dark:text-zinc-400">
              A place to share your world, discover new perspectives, and
              connect with people who matter.
            </p>
          </div>

          {/* Links */}
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 sm:gap-16">
            {/* Product */}
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                Product
              </h3>

              <ul className="mt-4 space-y-3 text-sm text-zinc-500 dark:text-zinc-400">
                <li>
                  <Link
                    href="/#create"
                    className="transition hover:text-fuchsia-500"
                  >
                    Publish a Post
                  </Link>
                </li>

                <li>
                  <Link
                    href="/#how-it-works"
                    className="transition hover:text-fuchsia-500"
                  >
                    How It Works
                  </Link>
                </li>

                <li>
                  <Link
                    href="/guidelines"
                    className="transition hover:text-fuchsia-500"
                  >
                    Community Guidelines
                  </Link>
                </li>
              </ul>
            </div>

            {/* Company */}
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                Company
              </h3>

              <ul className="mt-4 space-y-3 text-sm text-zinc-500 dark:text-zinc-400">
                <li>
                  <a
                    href="mailto:space.photobid@gmail.com"
                    className="transition hover:text-fuchsia-500"
                  >
                    Contact Us
                  </a>
                </li>

                <li>
                  <a
                    href="https://x.com/krishkods"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-fuchsia-500"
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
                    className="transition hover:text-fuchsia-500"
                  >
                    Privacy Policy
                  </Link>
                </li>

                <li>
                  <Link
                    href="/terms"
                    className="transition hover:text-fuchsia-500"
                  >
                    Terms of Service
                  </Link>
                </li>

                <li>
                  <Link
                    href="/guidelines"
                    className="transition hover:text-fuchsia-500"
                  >
                    Community Guidelines
                  </Link>
                </li>

                <li>
                  <Link
                    href="/content-policy"
                    className="transition hover:text-fuchsia-500"
                  >
                    Content Policy
                  </Link>
                </li>

                <li>
                  <Link
                    href="/report"
                    className="transition hover:text-fuchsia-500"
                  >
                    Report Content
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="my-10 h-px bg-zinc-200/70 dark:bg-white/10" />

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
      className="font-semibold text-zinc-900 transition hover:text-fuchsia-500 dark:text-white"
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
        className="text-[15px] font-bold text-zinc-900 transition hover:text-fuchsia-500 dark:text-white"
      >
        @krishkods
      </a>
    </span>

    <a
      href="https://github.com/krishkhare049"
      target="_blank"
      rel="noopener noreferrer"
      className="font-bold transition hover:text-fuchsia-500"
    >
      GitHub
    </a>
  </div>

  <p className="flex items-center gap-1.5">
    Made with <span className="text-fuchsia-500">♥</span> for the internet
  </p>
</div>
      </div>
    </footer>
  );
}