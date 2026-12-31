import { useEffect, useState } from "react";
import { dayNumber, dayStart } from "../game/day";

const pad = (n: number) => String(n).padStart(2, "0");

export const Countdown = () => {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const s = Math.max(0, Math.floor((dayStart(dayNumber(now) + 1) - now) / 1000));
  return (
    <p className="countdown">
      Ný orð eftir <time>{`${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`}</time>
    </p>
  );
};
