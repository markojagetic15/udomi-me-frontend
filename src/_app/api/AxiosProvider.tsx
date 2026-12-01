import React, { createContext, useMemo } from 'react';
import Axios, { AxiosInstance } from 'axios';
import { useQueryClient } from '@tanstack/react-query';

export type AxiosContextType = {
  axios: AxiosInstance;
};

export const AxiosContext = createContext<AxiosContextType>({
  axios: Axios,
});

const extractMessage = (data: unknown, fallback: string): string => {
  const raw = (data as { message?: unknown })?.message;
  if (!raw) return fallback;
  if (Array.isArray(raw)) return String(raw[0] ?? fallback);
  return String(raw);
};

// Cached data only its owner may see.
const PRIVATE_QUERIES = [
  'admin',
  'conversation',
  'conversations',
  'favorites',
  'messages',
  'my-listings',
  'notifications',
  'saved-searches',
];

export const AxiosProvider = ({
  children,
}: React.PropsWithChildren<unknown>) => {
  const queryClient = useQueryClient();
  const backendService = useMemo(() => {
    const instance = Axios.create({
      baseURL: import.meta.env.VITE_APP_BACKEND_URL as string,
      withCredentials: true,
    });

    instance.interceptors.response.use(
      // Hooks receive the payload directly, not the Axios response.
      (response) => response.data,
      (error) => {
        error.message = extractMessage(error.response?.data, error.message);
        const status = error.response?.status;
        // The session expired or was revoked while the app was open. Ask /me
        // before logging the UI out: a request sent just before the cookie was
        // re-issued (password change, enabling 2FA) also gets a 401.
        if (
          status === 401 &&
          error.message === 'Unauthorized' &&
          queryClient.getQueryData(['me'])
        ) {
          if (error.config?.url === '/me') {
            queryClient.setQueryData(['me'], null);
            queryClient.removeQueries({
              predicate: (q) =>
                PRIVATE_QUERIES.includes(q.queryKey[0] as string),
            });
          } else {
            queryClient.invalidateQueries(
              { queryKey: ['me'] },
              { cancelRefetch: false }
            );
          }
        }
        // A banned account is logged out everywhere it's used. Drop the cookie
        // too, or every later page load lands on the banned screen again.
        if (status === 403 && error.message === 'ACCOUNT_BANNED') {
          instance
            .post('/logout')
            .catch(() => undefined)
            .finally(() => {
              if (!window.location.pathname.startsWith('/login'))
                window.location.href = '/login?error=banned';
            });
        }
        return Promise.reject(error);
      }
    );

    return instance;
  }, [queryClient]);

  return (
    <AxiosContext.Provider value={{ axios: backendService }}>
      {children}
    </AxiosContext.Provider>
  );
};
