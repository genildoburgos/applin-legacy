import { useEffect, useState } from 'react';

/**
 * Returns `true` after the component has mounted on the client.
 *
 * Use this to guard client-only renders (e.g. localStorage, window) and
 * prevent hydration mismatches without repeating the useState+useEffect
 * pattern in every component.
 */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);
  return mounted;
}
