import React, { createContext, useContext } from 'react';

interface NavBackContextValue {
  canGoBack: boolean;
  backLabel: string;
  goBack: () => void;
}

const NavBackContext = createContext<NavBackContextValue>({
  canGoBack: false,
  backLabel: 'Dashboard',
  goBack: () => {},
});

export const NavBackProvider: React.FC<{
  value: NavBackContextValue;
  children: React.ReactNode;
}> = ({ value, children }) => (
  <NavBackContext.Provider value={value}>{children}</NavBackContext.Provider>
);

export function useNavBack() {
  return useContext(NavBackContext);
}
