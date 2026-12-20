import { Skeleton } from '@/components/ui/skeleton';

export function ProductSkeleton() {
  return (
    <div className="flex flex-col justify-between rounded-xl border border-border bg-surface p-3.5 sm:p-4">
      <div>
        <Skeleton className="aspect-[4/4] w-full rounded-lg bg-secondary" />
        <Skeleton className="mt-3.5 h-3 w-20 bg-secondary" />
        <Skeleton className="mt-2 h-5 w-4/5 bg-secondary" />
        <Skeleton className="mt-2 h-5 w-1/2 bg-secondary" />
        <div className="mt-4 flex gap-1.5">
          <Skeleton className="h-8 w-12 rounded-md bg-secondary" />
          <Skeleton className="h-8 w-12 rounded-md bg-secondary" />
          <Skeleton className="h-8 w-12 rounded-md bg-secondary" />
        </div>
      </div>
      <Skeleton className="mt-4 h-10 w-full rounded-md bg-secondary" />
    </div>
  );
}
