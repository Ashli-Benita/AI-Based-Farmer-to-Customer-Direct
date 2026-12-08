import { createContext, useContext } from 'react';

export const AuthContext = createContext(null);

export const ROLE_HOME_ROUTE = {
  FARMER: '/farmer/dashboard',
  VILLAGE_ASSISTANT: '/assistant',
  CONSUMER: '/buyer/dashboard',
  RETAILER: '/buyer/dashboard',
  ADMIN: '/admin',
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
