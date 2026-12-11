import type { Metadata } from 'next';
import { fetchServerApiSafe } from '@/lib/serverApi';
import LovedShops, { type Shop } from '../LovedShops';

export const metadata: Metadata = {
  title: 'All shops | ReDiCycle',
  description: 'Every shop on ReDiCycle with secondhand items for sale.',
};

/** Every shop that has at least one item for sale, most items first. */
const ShopsPage = async () => {
  const shopsResult = await fetchServerApiSafe<{ shops: Shop[] }>('/shops');

  return (
    <LovedShops
      initialShops={shopsResult.data?.shops}
      initialError={shopsResult.error !== null}
      asPage
    />
  );
};

export default ShopsPage;
