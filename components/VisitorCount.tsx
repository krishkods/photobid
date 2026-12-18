"use client";

import { useEffect, useState } from "react";

export default function VisitorCount() {
  const [visitors, setVisitors] = useState<{ totalVisitors: number; todayVisitors: number } | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/analytics/visitors", { method: "POST" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to record visitor");
        return response.json() as Promise<{ totalVisitors: number; todayVisitors: number }>;
      })
      .then((data) => {
        if (active) setVisitors(data);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  return (
    <div>
      <p className="text-2xl font-black tracking-tight dark:text-white">
        {visitors === null ? "—" : new Intl.NumberFormat().format(visitors.totalVisitors)}
      </p>
      <p className="mt-1 text-xs text-zinc-500 dark:text-white">Total platform visits</p>
      <p className="mt-2 text-xs font-semibold text-zinc-400 dark:text-white">
        {visitors === null ? "—" : new Intl.NumberFormat().format(visitors.todayVisitors)} today
      </p>
    </div>
  );
}
