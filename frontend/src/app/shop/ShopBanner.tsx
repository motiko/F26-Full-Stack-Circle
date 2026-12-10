import type { ReactNode } from 'react';
import { Avatar } from '@/components';

interface ShopBannerProps {
  name: string;
  subline: string | null;
  owner: { name: string; avatarUrl: string | null };
  itemCountLabel: string;
  /** Optional button or link on the right, e.g. "Edit account" for the owner. */
  action?: ReactNode;
}

/** Full-width shop header shared by the owner's `/shop` and the public `/shops/[id]` page. */
const ShopBanner = ({ name, subline, owner, itemCountLabel, action }: ShopBannerProps) => (
  <section className="relative left-1/2 w-screen -translate-x-1/2 bg-primary py-8 text-white">
    <div className="mx-auto flex w-full max-w-[1076px] flex-col items-center gap-5 px-8 min-[800px]:flex-row">
      <div className="flex h-24 w-24 shrink-0 items-center justify-center">
        <Avatar name={owner.name} src={owner.avatarUrl ?? undefined} size="lg" />
      </div>

      <div className="min-w-0 flex-1 text-center min-[800px]:text-left">
        <h1 className="font-display text-[28px] font-black leading-tight">{name}</h1>

        {subline && <p className="mt-1 text-sm text-[#eaf6fa]">{subline}</p>}

        <p className="mt-2 font-bold">{itemCountLabel}</p>
      </div>

      {action}
    </div>
  </section>
);

export default ShopBanner;
