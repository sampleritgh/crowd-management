import { useContext } from 'react';
import { LiveContext } from '../context/live-context';

export function useLive() {
  const ctx = useContext(LiveContext);
  if (!ctx) {
    throw new Error('useLive must be used inside <LiveProvider>');
  }
  return ctx;
}
