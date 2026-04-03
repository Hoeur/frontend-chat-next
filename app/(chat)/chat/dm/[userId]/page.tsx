'use client';

import { use } from 'react';
import { DmView } from '@/components/dm/DmView';

export default function DmPage({ params }: { params: Promise<{ userId: string }> }) {
  const { userId } = use(params);
  return <DmView userId={userId} />;
}
