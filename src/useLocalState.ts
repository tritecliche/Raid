import { useEffect, useState } from 'react';

// Everything the armory saves lives in this browser's own storage, on this device.
// Nothing is sent online, and no sign-in is needed.
const PREFIX = 'raid-armory:';

export function useLocalState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = window.localStorage.getItem(PREFIX + key);
      return saved ? (JSON.parse(saved) as T) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch (err) {
      console.error('Could not save to this device:', err);
    }
  }, [key, value]);

  return [value, setValue] as const;
}

export function newId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).substring(2, 15);
}
