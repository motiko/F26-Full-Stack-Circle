'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { ShopCard } from '@/components/ShopCard';
import { api } from '@/config/api';

export type Shop = {
  id: string;
  name: string;
  owner: {
    id: string;
    name: string;
    avatarUrl: string | null;
  };
  itemCount: number;
};

interface LovedShopsProps {
  initialShops?: Shop[];
  initialError?: boolean;
  /** How many shops to load on retry; omit to load every shop (the /shops page). */
  take?: number;
  /** Shows a "see all shops" link to /shops next to the heading (the home page row). */
  showSeeAll?: boolean;
  /** Renders the heading as the page's h1 instead of a section h2. */
  asPage?: boolean;
}

const LovedShops = ({
  initialShops = [],
  initialError = false,
  take,
  showSeeAll = false,
  asPage = false,
}: LovedShopsProps) => {
  const [shops, setShops] = useState<Shop[]>(initialShops);
  const [error, setError] = useState<boolean>(initialError);
  const [loading, setLoading] = useState<boolean>(false);
  const controllerRef = useRef<AbortController | null>(null);
  const router = useRouter();

  useEffect(() => () => controllerRef.current?.abort(), []);

  const retry = async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    setError(false);

    try {
      const response = await api.get<{ shops: Shop[] }>(take ? `/shops?take=${take}` : '/shops', {
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;

      setShops(response?.shops ?? []);
      setLoading(false);
    } catch {
      if (controller.signal.aborted) return;

      setShops([]);
      setError(true);
      setLoading(false);
    }
  };

  const Heading = asPage ? 'h1' : 'h2';
  const skeletonCount = take ?? 8;

  return (
    <section aria-labelledby="shops-heading" className="mt-9 mb-12">
      <div className="mb-5 flex flex-wrap items-baseline gap-3">
        <Heading
          id="shops-heading"
          className="font-display text-[24px] font-black tracking-[-0.3px] text-ink"
        >
          {asPage ? 'all shops 💛' : 'shops we love 💛'}
        </Heading>
        <p className="text-body text-muted">lovely humans selling lovely things</p>
        {showSeeAll && (
          <Link
            href="/shops"
            className="ml-auto shrink-0 text-caption font-bold text-title hover:underline"
          >
            <span className="max-[800px]:hidden">see all shops →</span>
            <span className="hidden max-[800px]:inline">see all →</span>
          </Link>
        )}
      </div>

      <div aria-busy={loading}>
        {loading ? (
          <div role="status" aria-label="Loading shops">
            <span className="sr-only">Loading shops…</span>
            <div aria-hidden="true" className="grid grid-cols-2 gap-4 min-[800px]:grid-cols-4">
              {Array.from({ length: skeletonCount }, (_, index) => (
                <div
                  key={index}
                  className="h-44 rounded-card bg-border motion-safe:animate-pulse"
                />
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="flex flex-wrap items-center gap-4">
            <p role="alert" className="text-danger-text">
              We couldn&apos;t load shops. Please try again.
            </p>
            <Button variant="ghost" size="sm" onClick={() => void retry()}>
              Try again
            </Button>
          </div>
        ) : !shops.length ? (
          <EmptyState
            emoji="🏪"
            title="No shops are open yet."
            description="Check back soon or start your own shop."
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 min-[800px]:grid-cols-4">
            {shops.map((shop) => (
              <ShopCard
                key={shop.id}
                name={shop.name}
                itemCount={shop.itemCount}
                avatarUrl={shop.owner.avatarUrl ?? undefined}
                onClick={() => router.push(`/shops/${shop.id}`)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default LovedShops;
