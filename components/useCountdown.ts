import { useEffect, useEffectEvent } from 'react';

// Recompute from the deadline even when a background tab delays a tick.
export default function useCountdown(deadline: number | null, onTick: (remaining: number) => void) {
  const report = useEffectEvent(onTick);
  useEffect(() => {
    if (deadline === null) return;
    let timer: number;
    const tick = () => {
      const left = Math.max(0, deadline - Date.now());
      report(left);
      if (left > 0) timer = window.setTimeout(tick, left % 1000 || 1000);
    };
    timer = window.setTimeout(tick, 0);
    return () => window.clearTimeout(timer);
  }, [deadline]);
}
