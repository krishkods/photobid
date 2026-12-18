"use client";

import { FormEvent, useState } from "react";

type ReportPostButtonProps = {
  postId: string;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
};

export default function ReportPostButton({
  postId,
  isOpen,
  onOpen,
  onClose,
}: ReportPostButtonProps) {
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSending(true);
    setMessage("");

    const form = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          postId,
          reason: form.get("reason"),
          description: form.get("description"),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Could not submit report.");
      }

      setMessage("Report submitted successfully.");
      event.currentTarget.reset();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not submit report.",
      );
    } finally {
      setSending(false);
    }
  }

  const isSuccess = message === "Report submitted successfully.";

  function toggle() {
    if (isOpen) {
      onClose();
    } else {
      onOpen();
    }
  }

  return (
    <div className="relative mt-3">
      {/* Report trigger */}
      <button
        type="button"
        onClick={toggle}
        aria-expanded={isOpen}
        aria-controls={`report-panel-${postId}`}
        className="
          group flex w-full items-center justify-between
          rounded-xl border border-zinc-200/80
          bg-zinc-50/80 px-3 py-2.5
          text-left
          transition-all duration-200
          hover:border-zinc-300
          hover:bg-zinc-100
          active:scale-[0.99]
          dark:border-white/[0.08]
          dark:bg-white/[0.03]
          dark:hover:border-white/[0.14]
          dark:hover:bg-white/[0.06]
        "
      >
        <span className="flex items-center gap-2.5">
          {/* Report icon */}
          <span
            className="
              flex h-7 w-7 items-center justify-center
              rounded-lg
              bg-white
              text-zinc-500
              shadow-sm
              ring-1 ring-zinc-200/70
              transition-colors
              group-hover:text-zinc-900
              dark:bg-white/[0.06]
              dark:text-zinc-400
              dark:ring-white/[0.08]
              dark:group-hover:text-white
            "
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 21V4" />
              <path d="M5 5c4-3 6 3 10 0 1.5-1.1 2.8-1.1 4-.3v8.6c-1.2-.8-2.5-.8-4 .3-4 3-6-3-10 0" />
            </svg>
          </span>

          <span
            className="
              block text-[11px] font-semibold
              text-zinc-700
              dark:text-zinc-200
            "
          >
            Report this post
          </span>
        </span>

        {/* Chevron */}
        <span
          className={`
            flex h-6 w-6 items-center justify-center
            rounded-full
            text-zinc-400
            transition-transform duration-200
            ${isOpen ? "rotate-180" : ""}
          `}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>
      </button>

      {/* Report panel */}
      {isOpen && (
        <div
          id={`report-panel-${postId}`}
          className="
            mt-2 overflow-hidden
            rounded-2xl
            border border-zinc-200/80
            bg-white
            shadow-[0_12px_35px_rgba(0,0,0,0.08)]
            animate-in fade-in slide-in-from-top-1 duration-200
            dark:border-white/[0.08]
            dark:bg-zinc-950
            dark:shadow-[0_12px_35px_rgba(0,0,0,0.3)]
          "
        >
          <form onSubmit={submit}>
            {/* Header */}
            <div
              className="
                flex items-center justify-between
                border-b border-zinc-100
                px-4 py-3
                dark:border-white/[0.06]
              "
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="
                    flex h-7 w-7 items-center justify-center
                    rounded-lg
                    bg-zinc-50
                    text-zinc-500
                    ring-1 ring-zinc-200/70
                    dark:bg-white/[0.04]
                    dark:text-zinc-400
                    dark:ring-white/[0.08]
                  "
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 21V4" />
                    <path d="M5 5c4-3 6 3 10 0 1.5-1.1 2.8-1.1 4-.3v8.6c-1.2-.8-2.5-.8-4 .3-4 3-6-3-10 0" />
                  </svg>
                </span>

                <div>
                  <p className="text-[11px] font-semibold text-zinc-900 dark:text-white">
                    Report this post
                  </p>
                  <p className="mt-0.5 text-[9px] text-zinc-400">
                    Tell us what is wrong with this post.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="
                  flex h-7 w-7 items-center justify-center
                  rounded-full
                  text-zinc-400
                  transition-colors
                  hover:bg-zinc-100
                  hover:text-zinc-700
                  dark:hover:bg-white/[0.06]
                  dark:hover:text-zinc-200
                "
                aria-label="Close report form"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>

            <div className="space-y-3 p-4">
              {/* Reason */}
              <label className="block">
                <span className="mb-1.5 block text-[9px] font-medium uppercase tracking-[0.08em] text-zinc-400">
                  Reason
                </span>

                <div className="relative">
                  <select
                    id={`report-reason-${postId}`}
                    name="reason"
                    defaultValue="other_policy_violation"
                    className="
                      w-full appearance-none rounded-xl
                      border border-zinc-200
                      bg-zinc-50
                      px-3 py-2.5 pr-8
                      text-[11px] font-medium text-zinc-800
                      outline-none transition
                      focus:border-zinc-400
                      focus:bg-white
                      focus:ring-4 focus:ring-zinc-100
                      dark:border-white/[0.08]
                      dark:bg-white/[0.03]
                      dark:text-zinc-200
                      dark:focus:border-white/20
                      dark:focus:bg-white/[0.05]
                      dark:focus:ring-white/[0.04]
                    "
                  >
                    <option value="illegal_content">Illegal content</option>
                    <option value="minors">
                      Sexual content involving minors
                    </option>
                    <option value="non_consensual_intimate_imagery">
                      Non-consensual intimate imagery
                    </option>
                    <option value="mislabelled_explicit_content">
                      Explicit content incorrectly labeled
                    </option>
                    <option value="harassment_abuse">
                      Harassment or abuse
                    </option>
                    <option value="copyright_infringement">
                      Copyright infringement
                    </option>
                    <option value="spam_scam">Spam or scam</option>
                    <option value="other_policy_violation">
                      Other policy violation
                    </option>
                  </select>

                  <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    className="
                      pointer-events-none absolute right-3 top-1/2
                      h-3.5 w-3.5 -translate-y-1/2
                      text-zinc-400
                    "
                    aria-hidden="true"
                  >
                    <path
                      d="m5 7.5 5 5 5-5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </label>

              {/* Description */}
              <label className="block">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[9px] font-medium uppercase tracking-[0.08em] text-zinc-400">
                    Additional details
                  </span>
                  <span className="text-[9px] text-zinc-400">Optional</span>
                </div>

                <textarea
                  id={`report-description-${postId}`}
                  name="description"
                  maxLength={500}
                  rows={3}
                  placeholder="Add a little more context..."
                  className="
                    w-full resize-none rounded-xl
                    border border-zinc-200
                    bg-zinc-50
                    px-3 py-2.5
                    text-[11px] leading-4 text-zinc-800
                    outline-none placeholder:text-zinc-400
                    transition
                    focus:border-zinc-400
                    focus:bg-white
                    focus:ring-4 focus:ring-zinc-100
                    dark:border-white/[0.08]
                    dark:bg-white/[0.03]
                    dark:text-zinc-200
                    dark:placeholder:text-zinc-500
                    dark:focus:border-white/20
                    dark:focus:bg-white/[0.05]
                    dark:focus:ring-white/[0.04]
                  "
                />
              </label>

              {/* Submit */}
              <button
                type="submit"
                disabled={sending}
                className="
                  flex w-full items-center justify-center gap-2
                  rounded-xl
                  bg-zinc-950
                  px-3 py-2.5
                  text-[11px] font-semibold text-white
                  shadow-sm
                  transition-all
                  hover:bg-zinc-800
                  active:scale-[0.98]
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                  dark:bg-white
                  dark:text-zinc-950
                  dark:hover:bg-zinc-200
                "
              >
                {sending ? (
                  <>
                    <span
                      className="
                        h-3 w-3 animate-spin rounded-full border-2
                        border-white/30 border-t-white
                        dark:border-zinc-950/30
                        dark:border-t-zinc-950
                      "
                    />
                    Sending...
                  </>
                ) : (
                  <>
                    Submit report
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12h14" />
                      <path d="m13 6 6 6-6 6" />
                    </svg>
                  </>
                )}
              </button>

              {/* Message */}
              {message && (
                <div
                  className={`
                    rounded-xl px-3 py-2.5
                    text-[10px] leading-4
                    ${
                      isSuccess
                        ? "border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300"
                        : "border border-red-200 bg-red-50 text-red-600 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-300"
                    }
                  `}
                >
                  {message}
                </div>
              )}
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
