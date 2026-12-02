import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { ApiError } from '../api/client';

// `retry` maksimal 1x hanya untuk gangguan jaringan / server (5xx), tidak mengulang galat 4xx (400/401/403/404)
// agar respons terlarang/validasi tidak memicu permintaan ganda. `refetchOnWindowFocus: false` agar perpindahan
// tab browser tidak memicu ulang semua fetch. Cache hanya di memori.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (gagalKe, galat) => {
        if (galat instanceof ApiError && galat.status >= 400 && galat.status < 500) return false;
        return gagalKe < 1;
      },
      refetchOnWindowFocus: false,
    },
  },
});

export function QueryProvider({ children }: { children: React.ReactNode }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
