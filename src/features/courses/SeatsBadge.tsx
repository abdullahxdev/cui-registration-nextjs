import { Badge } from '@/components/ui/badge';

/** Seats left as a Badge. The text carries the meaning, so colour is never the only cue. */
export default function SeatsBadge({ left, capacity }: { left: number; capacity: number }) {
  if (left === 0) return <Badge variant="destructive">Full</Badge>;
  const variant = left <= 5 ? 'warning' : 'success';
  return (
    <Badge variant={variant} aria-label={`${left} of ${capacity} seats left`}>
      {left} left
    </Badge>
  );
}
