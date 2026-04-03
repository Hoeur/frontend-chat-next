'use client';

import { use } from 'react';
import { RoomView } from '@/components/rooms/RoomView';

export default function RoomPage({ params }: { params: Promise<{ roomId: string }> }) {
  const { roomId } = use(params);
  return <RoomView roomId={roomId} />;
}
