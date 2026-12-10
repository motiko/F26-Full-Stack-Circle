'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components';
import useAuth from '@/hooks/useAuth';

/** Shows a "Manage shop" button only when the signed-in user owns this shop. */
const OwnShopAction = ({ shopId }: { shopId: string }) => {
  const { user } = useAuth();
  const router = useRouter();

  if (user?.shop?.id !== shopId) return null;

  return (
    <Button type="button" variant="outlineLight" onClick={() => router.push('/shop')}>
      Manage shop
    </Button>
  );
};

export default OwnShopAction;
