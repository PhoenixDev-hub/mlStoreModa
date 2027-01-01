interface Scheduled {
  isActive: boolean;
  startsAt: Date | null;
  endsAt: Date | null;
}

export function isVisible(item: Scheduled, now: Date): boolean {
  const started = !item.startsAt || item.startsAt <= now;
  const ended = item.endsAt !== null && item.endsAt <= now;
  return item.isActive && started && !ended;
}
