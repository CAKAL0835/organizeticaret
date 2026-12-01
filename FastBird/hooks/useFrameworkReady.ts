import { useEffect, useState } from 'react';

declare global {
  interface Window {
    frameworkReady?: () => void;
  }
}

export function useFrameworkReady() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
    window.frameworkReady?.();
  }, []);

  return ready;
}
