"use client";

import { useEffect, useState } from "react";
import HallOfFameModal from "@/components/HallOfFameModal";

export default function MidnightCountdown() {
  const [secondsRemaining, setSecondsRemaining] = useState<number>(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    function calculateSecondsRemaining() {
      const now = new Date();
      const nextMidnightUtc = new Date(
        Date.UTC(
          now.getUTCFullYear(),
          now.getUTCMonth(),
          now.getUTCDate() + 1,
          0,
          0,
          0
        )
      );
      return Math.max(0, Math.floor((nextMidnightUtc.getTime() - now.getTime()) / 1000));
    }

    setSecondsRemaining(calculateSecondsRemaining());

    const timer = setInterval(() => {
      setSecondsRemaining(calculateSecondsRemaining());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const hours = Math.floor(secondsRemaining / 3600);
  const minutes = Math.floor((secondsRemaining % 3600) / 60);
  const seconds = secondsRemaining % 60;

  // Percentage of 24h passed
  const totalDaySeconds = 86400;
  const elapsedSeconds = totalDaySeconds - secondsRemaining;
  const progressPercent = Math.min(100, Math.max(0, (elapsedSeconds / totalDaySeconds) * 100));

  return (
    <>
      <div className="mx-auto max-w-xl px-4 py-2">
        <div className="relative overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-rose-500/10 p-3 shadow-sm backdrop-blur-md dark:border-amber-400/20 dark:from-amber-950/20 dark:via-orange-950/20 dark:to-rose-950/20 sm:p-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            {/* Countdown Display */}
            <div className="flex items-center gap-2.5 text-center sm:text-left">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white shadow-md shadow-amber-500/30 font-black text-sm">
                ⏱️
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    Daily Midnight Lock
                  </span>
                  <span className="inline-flex items-center rounded-full bg-amber-100 px-1.5 py-0.2 text-[8px] font-bold text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
                    UTC
                  </span>
                </div>
                <div className="font-mono text-sm sm:text-base font-black tracking-tight text-zinc-900 dark:text-white">
                  {String(hours).padStart(2, "0")}h : {String(minutes).padStart(2, "0")}m : {String(seconds).padStart(2, "0")}s
                  <span className="ml-1 text-[10px] font-normal text-zinc-500 dark:text-zinc-400">
                    until billboard locks
                  </span>
                </div>
              </div>
            </div>

            {/* Action Button */}
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-white/90 px-3.5 py-1.5 text-xs font-black text-amber-950 shadow-sm transition hover:scale-105 hover:bg-amber-50 dark:bg-zinc-900 dark:text-amber-200 dark:hover:bg-zinc-800"
            >
              <span>🏆</span> Hall of Fame
            </button>
          </div>

          {/* Progress Bar */}
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-amber-500/20 dark:bg-white/10">
            <div
              className="h-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 transition-all duration-1000 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      <HallOfFameModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        secondsRemaining={secondsRemaining}
      />
    </>
  );
}
