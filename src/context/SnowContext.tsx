import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { ENABLE_HOLIDAY_EDITION } from '../config/theme';
import { usePrefersReducedMotion } from '../hooks/useMediaQuery';

const SNOW_STORAGE_KEY = 'kaze_snow';

interface SnowValue {
  snowing: boolean;
  toggle: () => void;
}

const SnowContext = createContext<SnowValue>({ snowing: false, toggle: () => undefined });

function readChoice(): boolean | null {
  try {
    const saved = localStorage.getItem(SNOW_STORAGE_KEY);
    return saved === null ? null : saved === 'on';
  } catch {
    return null;
  }
}

export const SnowProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const reducedMotion = usePrefersReducedMotion();
  const [choice, setChoice] = useState<boolean | null>(readChoice);

  // No choice yet: snow falls unless the device asks for less motion.
  const snowing = ENABLE_HOLIDAY_EDITION && (choice ?? !reducedMotion);

  const toggle = useCallback(() => {
    const next = !snowing;
    setChoice(next);
    try {
      localStorage.setItem(SNOW_STORAGE_KEY, next ? 'on' : 'off');
    } catch {
      // Not remembered in private mode.
    }
  }, [snowing]);

  const value = useMemo(() => ({ snowing, toggle }), [snowing, toggle]);
  return <SnowContext.Provider value={value}>{children}</SnowContext.Provider>;
};

export const useSnow = () => useContext(SnowContext);
