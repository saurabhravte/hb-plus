import { createContext, useContext } from 'react';

/** Lets page headers open the web drawer on narrow windows. Null on native. */
export interface ShellContextValue {
  openMenu: (() => void) | null;
}

export const ShellContext = createContext<ShellContextValue>({ openMenu: null });

export const useShell = () => useContext(ShellContext);
