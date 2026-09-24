"use client";

import { useState } from "react";
import BoostBidModal from "@/components/BoostBidModal";

interface BoostBidButtonProps {
  postId: string;
  handle: string;
  currentBid: number;
  isOwner?: boolean;
  variant?: "badge" | "pill" | "icon" | "primary";
  size?: "sm" | "md";
  className?: string;
  label?: string;
}

export default function BoostBidButton({
  postId,
  handle,
  currentBid,
  isOwner = false,
  variant = "pill",
  size = "md",
  className = "",
  label,
}: BoostBidButtonProps) {
  const [modalOpen, setModalOpen] = useState(false);

  function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setModalOpen(true);
  }

  const sizeClasses = {
    sm: "px-2.5 py-1 text-[11px] gap-1",
    md: "px-3.5 py-1.5 text-xs font-bold gap-1.5",
  }[size];

  return (
    <>
      {variant === "primary" ? (
        <button
          type="button"
          onClick={handleClick}
          className={[
            "inline-flex items-center justify-center rounded-full bg-gradient-to-r from-fuchsia-600 to-orange-500 font-black text-white shadow-md shadow-fuchsia-500/20 transition hover:brightness-110 active:scale-95",
            sizeClasses,
            className,
          ].join(" ")}
        >
          <span>⚡</span>
          <span>{label || (isOwner ? "Add to Bid" : "Boost Bid")}</span>
        </button>
      ) : variant === "badge" ? (
        <button
          type="button"
          onClick={handleClick}
          title={isOwner ? "Increase your bid" : "Boost this post's ranking"}
          className={[
            "inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800 transition hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300",
            className,
          ].join(" ")}
        >
          <span>⚡</span>
          <span>Boost</span>
        </button>
      ) : variant === "icon" ? (
        <button
          type="button"
          onClick={handleClick}
          title={isOwner ? "Add to bid" : "Boost post"}
          className={[
            "flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white/80 text-amber-500 transition hover:border-amber-400 hover:bg-amber-50 hover:text-amber-600 dark:border-white/10 dark:bg-white/5 dark:hover:bg-amber-500/10",
            className,
          ].join(" ")}
        >
          ⚡
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className={[
            "inline-flex items-center rounded-full border border-zinc-200 bg-white/90 text-zinc-800 transition hover:border-orange-400 hover:bg-orange-50/70 hover:text-orange-600 active:scale-95 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200 dark:hover:border-orange-500/30 dark:hover:bg-orange-500/10 dark:hover:text-orange-300",
            sizeClasses,
            className,
          ].join(" ")}
        >
          <span className="text-amber-500">⚡</span>
          <span>{label || (isOwner ? "Add to bid" : "Boost")}</span>
        </button>
      )}

      {modalOpen && (
        <BoostBidModal
          postId={postId}
          handle={handle}
          currentBid={currentBid}
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          isOwner={isOwner}
        />
      )}
    </>
  );
}
