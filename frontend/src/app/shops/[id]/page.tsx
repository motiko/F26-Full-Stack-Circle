import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ShopItem } from '@/app/types/shop.types.';
import { EmptyState } from '@/components';
import { ApiError } from '@/config/api';
import { fetchServerApi } from '@/lib/serverApi';
import ShopBanner from '@/app/shop/ShopBanner';
import ShopItems from '@/app/shop/ShopItems';
import OwnShopAction from './OwnShopAction';

interface PublicShop {
  id: string;
  name: string;
  subline: string | null;
  owner: { id: string; name: string; avatarUrl: string | null };
  items: ShopItem[];
}

/** Returns null when the shop does not exist or the id is not a valid UUID. */
const getShop = async (id: string): Promise<PublicShop | null> => {
  try {
    const result = await fetchServerApi<{ shop: PublicShop }>(`/shops/${encodeURIComponent(id)}`);
    return result?.shop ?? null;
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) return null;
    throw error;
  }
};

interface ShopPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: ShopPageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const shop = await getShop(id);
    if (!shop) return { title: 'Shop not found' };
    const description = shop.subline ?? `Secondhand items from ${shop.name}.`;
    return { title: shop.name, description, openGraph: { title: shop.name, description } };
  } catch {
    return { title: 'Shop' };
  }
}

/** Public shop page: anyone can browse a seller's items that are still for sale. */
export default async function ShopPage({ params }: ShopPageProps) {
  const { id } = await params;
  const shop = await getShop(id);
  if (!shop) notFound();

  const items = shop.items.filter((item) => !item.sold);

  return (
    <div>
      <ShopBanner
        name={shop.name}
        subline={shop.subline}
        owner={shop.owner}
        itemCountLabel={`${items.length} ${items.length === 1 ? 'item' : 'items'} for sale`}
        action={<OwnShopAction shopId={shop.id} />}
      />

      <div className="mx-auto w-full max-w-[1076px] px-8 py-8">
        <ShopItems
          items={items}
          seller={shop.owner.name}
          emptyState={
            <EmptyState
              variant="boxed"
              emoji="🧺"
              title="Nothing for sale right now"
              description="This shop has no items listed. Check back soon."
            />
          }
        />
      </div>
    </div>
  );
}
