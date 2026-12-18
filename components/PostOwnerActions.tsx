"use client";

import { FormEvent, useState } from "react";

type OwnedPost = {
  id: string;
  handle: string;
  socialUrl?: string;
  caption: string;
};

type PostOwnerActionsProps = {
  post: OwnedPost;
  onChanged: () => Promise<void>;
  allowDelete?: boolean;

  // Controlled open state so only one card can be open at a time.
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
};

export default function PostOwnerActions({
  post,
  onChanged,
  allowDelete = true,
  isOpen,
  onOpen,
  onClose,
}: PostOwnerActionsProps) {
  const [handle, setHandle] = useState(post.handle);
  const [socialUrl, setSocialUrl] = useState(post.socialUrl ?? "");
  const [caption, setCaption] = useState(post.caption);

  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function edit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setBusy(true);
    setMessage("");

    try {
      const response = await fetch(`/api/posts/${post.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          handle,
          socialUrl,
          caption,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Could not update post.");
      }

      setMessage("Changes saved.");
      await onChanged();

      // Give the success message a moment before closing.
      setTimeout(() => {
        onClose();
      }, 600);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not update post."
      );
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (
      !window.confirm(
        "Delete this post? The image cannot be restored from this app."
      )
    ) {
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const response = await fetch(`/api/posts/${post.id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Could not delete post.");
      }

      onClose();
      await onChanged();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not delete post."
      );
    } finally {
      setBusy(false);
    }
  }

  function toggle() {
    if (isOpen) {
      onClose();
    } else {
      onOpen();
    }
  }

  return (
    <div className="relative mt-3">
      {/* Manage trigger */}
      <button
        type="button"
        onClick={toggle}
        aria-expanded={isOpen}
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
          {/* Settings icon */}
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
              <path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />
              <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.8 1.8-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.03 1.56V20h-2.54v-.1a1.7 1.7 0 0 0-1.03-1.56 1.7 1.7 0 0 0-1.88.34l-.06.06-1.8-1.8.06-.06A1.7 1.7 0 0 0 8.1 15a1.7 1.7 0 0 0-1.56-1.03H6v-2.54h.54A1.7 1.7 0 0 0 8.1 10.4a1.7 1.7 0 0 0-.34-1.88L7.7 8.46l1.8-1.8.06.06a1.7 1.7 0 0 0 1.88.34A1.7 1.7 0 0 0 12.47 5.5V5h2.54v.5a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.88-.34l.06-.06 1.8 1.8-.06.06a1.7 1.7 0 0 0-.34 1.88A1.7 1.7 0 0 0 20.94 11H21v2.54h-.06A1.7 1.7 0 0 0 19.4 15Z" />
            </svg>
          </span>

            <span
              className="
                block text-[11px] font-semibold
                text-zinc-700
                dark:text-zinc-200
              "
            >
              Manage your post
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

      {/* Editor */}
      {isOpen && (
        <div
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
          <form onSubmit={edit}>
            {/* Header */}
            <div
              className="
                flex items-center justify-between
                border-b border-zinc-100
                px-4 py-3
                dark:border-white/[0.06]
              "
            >
              <div>
                <p className="text-[11px] font-semibold text-zinc-900 dark:text-white">
                  Edit post
                </p>

                <p className="mt-0.5 text-[9px] text-zinc-400">
                  Update your public profile information
                </p>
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
                aria-label="Close editor"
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
              {/* Handle */}
              <label className="block">
                <span className="mb-1.5 block text-[9px] font-medium uppercase tracking-[0.08em] text-zinc-400">
                  Handle
                </span>

                <input
                  value={handle}
                  onChange={(event) => setHandle(event.target.value)}
                  maxLength={60}
                  placeholder="@yourhandle"
                  className="
                    w-full rounded-xl
                    border border-zinc-200
                    bg-zinc-50
                    px-3 py-2.5
                    text-xs text-zinc-800
                    outline-none
                    transition-all
                    placeholder:text-zinc-400
                    focus:border-zinc-400
                    focus:bg-white
                    focus:ring-4 focus:ring-zinc-100
                    dark:border-white/[0.08]
                    dark:bg-white/[0.03]
                    dark:text-zinc-100
                    dark:focus:border-white/20
                    dark:focus:bg-white/[0.05]
                    dark:focus:ring-white/[0.04]
                  "
                  aria-label="Social handle"
                />
              </label>

              {/* Social URL */}
              <label className="block">
                <span className="mb-1.5 block text-[9px] font-medium uppercase tracking-[0.08em] text-zinc-400">
                  Social profile
                </span>

                <div className="relative">
                  <span
                    className="
                      pointer-events-none absolute left-3 top-1/2
                      -translate-y-1/2
                      text-zinc-400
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
                    >
                      <path d="M10 13a5 5 0 0 0 7.07.07l2-2a5 5 0 0 0-7.07-7.07l-1.15 1.15" />
                      <path d="M14 11a5 5 0 0 0-7.07-.07l-2 2A5 5 0 0 0 7 20l1.15-1.15" />
                    </svg>
                  </span>

                  <input
                    value={socialUrl}
                    onChange={(event) => setSocialUrl(event.target.value)}
                    type="url"
                    placeholder="https://social.example/yourhandle"
                    className="
                      w-full rounded-xl
                      border border-zinc-200
                      bg-zinc-50
                      py-2.5 pl-9 pr-3
                      text-xs text-zinc-800
                      outline-none
                      transition-all
                      placeholder:text-zinc-400
                      focus:border-zinc-400
                      focus:bg-white
                      focus:ring-4 focus:ring-zinc-100
                      dark:border-white/[0.08]
                      dark:bg-white/[0.03]
                      dark:text-zinc-100
                      dark:focus:border-white/20
                      dark:focus:bg-white/[0.05]
                      dark:focus:ring-white/[0.04]
                    "
                    aria-label="Social media profile link"
                  />
                </div>
              </label>

              {/* Caption */}
              <label className="block">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[9px] font-medium uppercase tracking-[0.08em] text-zinc-400">
                    Caption
                  </span>

                  <span className="text-[9px] text-zinc-400">
                    {caption.length}/500
                  </span>
                </div>

                <textarea
                  value={caption}
                  onChange={(event) => setCaption(event.target.value)}
                  maxLength={500}
                  rows={3}
                  placeholder="Write something about your post..."
                  className="
                    w-full resize-none rounded-xl
                    border border-zinc-200
                    bg-zinc-50
                    px-3 py-2.5
                    text-xs leading-relaxed text-zinc-800
                    outline-none
                    transition-all
                    placeholder:text-zinc-400
                    focus:border-zinc-400
                    focus:bg-white
                    focus:ring-4 focus:ring-zinc-100
                    dark:border-white/[0.08]
                    dark:bg-white/[0.03]
                    dark:text-zinc-100
                    dark:focus:border-white/20
                    dark:focus:bg-white/[0.05]
                    dark:focus:ring-white/[0.04]
                  "
                  aria-label="Caption"
                />
              </label>

              {/* Notice */}
              <div
                className="
                  flex gap-2.5 rounded-xl
                  border border-zinc-200/70
                  bg-zinc-50
                  px-3 py-2.5
                  dark:border-white/[0.06]
                  dark:bg-white/[0.025]
                "
              >
                <svg
                  className="mt-0.5 shrink-0 text-zinc-400"
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 11v5" />
                  <path d="M12 8h.01" />
                </svg>

                <p className="text-[9px] leading-relaxed text-zinc-400">
                  The image and existing bids cannot be changed after
                  publishing.
                </p>
              </div>

              {/* Message */}
              {message && (
                <div
                  className={`
                    rounded-xl px-3 py-2.5 text-[10px]
                    ${
                      message === "Changes saved."
                        ? "border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300"
                        : "border border-red-200 bg-red-50 text-red-600 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-300"
                    }
                  `}
                >
                  {message}
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={busy}
                  className="
                    flex flex-1 items-center justify-center gap-2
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
                  {busy ? (
                    <>
                      <span
                        className="
                          h-3 w-3 animate-spin
                          rounded-full border-2
                          border-white/30 border-t-white
                          dark:border-zinc-950/30
                          dark:border-t-zinc-950
                        "
                      />
                      Saving
                    </>
                  ) : (
                    <>
                      Save changes
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M5 12h14" />
                        <path d="m13 6 6 6-6 6" />
                      </svg>
                    </>
                  )}
                </button>

                {allowDelete && (
                  <button
                    type="button"
                    onClick={remove}
                    disabled={busy}
                    className="
                      flex h-10 items-center justify-center
                      rounded-xl
                      border border-red-200
                      px-3
                      text-[10px] font-semibold text-red-500
                      transition-all
                      hover:bg-red-50
                      hover:text-red-600
                      active:scale-[0.98]
                      disabled:cursor-not-allowed
                      disabled:opacity-40
                      dark:border-red-400/20
                      dark:hover:bg-red-400/10
                    "
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}