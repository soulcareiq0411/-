import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { getSeasonalTheme, type SeasonalThemeDefinition } from '../data/themes';
import type { SeasonalThemeId } from '../types/store';

const SeasonalThemeContext = createContext<SeasonalThemeDefinition>(getSeasonalTheme('default'));

interface SeasonalThemeProviderProps {
  themeId?: SeasonalThemeId;
  children: ReactNode;
}

export function SeasonalThemeProvider({ themeId, children }: SeasonalThemeProviderProps) {
  const theme = getSeasonalTheme(themeId);
  return (
    <SeasonalThemeContext.Provider value={theme}>{children}</SeasonalThemeContext.Provider>
  );
}

export function useSeasonalTheme(): SeasonalThemeDefinition {
  return useContext(SeasonalThemeContext);
}
