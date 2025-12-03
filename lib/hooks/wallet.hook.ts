import { useQuery } from '@tanstack/react-query';
import { fetchWallet } from '../action/wallet.action';

const walletKeys = {
  all: ['wallet'] as const,
};

export function useWallet() {
  return useQuery({
    queryKey: walletKeys.all,
    queryFn: async () => await fetchWallet(),
    staleTime: 5 * 60 * 1000,
    // refetchOnWindowFocus: true,
  });
}
