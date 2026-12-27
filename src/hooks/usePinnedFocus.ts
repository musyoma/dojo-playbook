import type { PinnedItem } from '../types/dojo';
import { useLocalStorage } from './useLocalStorage';

const MAX_PINS = 5;

export function usePinnedFocus() {
  const [pins, setPins] = useLocalStorage<PinnedItem[]>('dojo-pinned-focus-v1', []);

  const isPinned = (id: string) => pins.some((p) => p.id === id);

  const togglePin = (item: PinnedItem): { added: boolean; limitHit?: boolean } => {
    const exists = pins.some((p) => p.id === item.id);
    if (exists) {
      setPins((prev) => prev.filter((p) => p.id !== item.id));
      return { added: false };
    }
    if (pins.length >= MAX_PINS) {
      return { added: false, limitHit: true };
    }
    setPins((prev) => [item, ...prev]);
    return { added: true };
  };

  const removePin = (id: string) => {
    setPins((prev) => prev.filter((p) => p.id !== id));
  };

  return { pins, isPinned, togglePin, removePin, maxPins: MAX_PINS };
}
