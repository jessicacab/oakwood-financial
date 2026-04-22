import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  description?: string;
  className?: string;
}

export function StatsCard({ title, value, description, className }: StatsCardProps) {
  return (
    <div className={cn('rounded-xl bg-white border border-neutral-100 p-5', className)}>
      <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">{title}</p>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-neutral-900">{value}</p>
      {description && (
        <p className="mt-1 text-xs text-neutral-400">{description}</p>
      )}
    </div>
  );
}
