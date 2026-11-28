"use client";
import { useEffect, useState } from "react";

const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Accra", hour: "2-digit", minute: "2-digit", hour12: false });

// Live local time in Accra. Renders a placeholder until mounted so server and client markup match.
export function AccraClock() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => setTime(fmt.format(new Date()));
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 15000);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, []);
  return <span className="accra-clock mono"><i />ACCRA · {time ?? "00:00"} GMT</span>;
}
