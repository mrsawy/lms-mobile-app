import { View, Text, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import React, { useState } from 'react';
import { useWallet } from '@/lib/hooks/wallet.hook';
import { Card } from '@/components/atoms/card';
import { Eye, EyeOff, Wallet, TrendingUp, Clock, AlertCircle } from 'lucide-react-native';
import { Button } from '@/components/ui/button';
import RefreshableScrollView from '@/components/molecules/refreshable-scrollview';

const WalletPage = () => {
  const { data: wallet, isLoading, error, refetch } = useWallet();
  const [isBalanceVisible, setIsBalanceVisible] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" color="#007AFF" />
        <Text className="mt-4 text-muted-foreground">Loading wallet...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <RefreshableScrollView onRefetch={onRefresh}>
        <View className="flex-1 items-center justify-center bg-background px-6">
          <AlertCircle size={48} color="#EF4444" />
          <Text className="mt-4 text-lg font-semibold text-foreground">Failed to load wallet</Text>
          <Text className="mt-2 text-center text-muted-foreground">
            {error instanceof Error ? error.message : 'An error occurred'}
          </Text>
          <Button onPress={() => refetch()} className="mt-6">
            <Text>Retry</Text>
          </Button>
        </View>
      </RefreshableScrollView>
    );
  }

  if (!wallet) {
    return (
      <RefreshableScrollView onRefetch={onRefresh}>
        <View className="flex-1 items-center justify-center bg-background">
          <Wallet size={48} color="#9CA3AF" />
          <Text className="mt-4 text-muted-foreground">No wallet found</Text>
        </View>
      </RefreshableScrollView>
    );
  }

  return (
    <RefreshableScrollView onRefetch={onRefresh}>
      <View className="px-4 py-6 pb-48">
        {/* Balance Card */}
        <Card className="mb-6 p-6">
          <View className="mb-4 flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <Wallet size={24} color="#007AFF" />
              <Text className="text-lg font-semibold text-foreground">Wallet Balance</Text>
            </View>
            <Button
              variant="ghost"
              size="icon"
              onPress={() => setIsBalanceVisible(!isBalanceVisible)}>
              {isBalanceVisible ? (
                <Eye size={20} color="#6B7280" />
              ) : (
                <EyeOff size={20} color="#6B7280" />
              )}
            </Button>
          </View>

          <Text className="mb-2 text-4xl font-bold text-foreground">
            {isBalanceVisible ? formatCurrency(wallet.balance, wallet.currency) : '••••••'}
          </Text>

          <Text className="text-sm text-muted-foreground">
            {wallet.currency.toUpperCase()} • {wallet.isActive ? 'Active' : 'Inactive'}
          </Text>

          {wallet.isFrozen && (
            <View className="mt-4 flex-row items-center gap-2 rounded-lg bg-yellow-100 p-3 dark:bg-yellow-900/20">
              <AlertCircle size={16} color="#F59E0B" />
              <Text className="text-sm text-yellow-800 dark:text-yellow-200">
                This wallet is currently frozen
              </Text>
            </View>
          )}
        </Card>

        {/* Quick Actions */}
        <View className="mb-6 flex-row gap-3">
          <Button className="flex-1" disabled={wallet.isFrozen}>
            <TrendingUp size={18} color="white" />
            <Text className="ml-2 font-semibold text-white">Send</Text>
          </Button>
          <Button variant="outline" className="flex-1">
            <TrendingUp size={18} color="#007AFF" style={{ transform: [{ rotate: '180deg' }] }} />
            <Text className="ml-2 font-semibold">Receive</Text>
          </Button>
        </View>

        {/* Wallet Info */}
        <Card className="mb-6 p-6">
          <Text className="mb-4 text-lg font-semibold text-foreground">Wallet Information</Text>

          <View className="space-y-4">
            <View className="flex-row justify-between border-b border-border py-3">
              <Text className="text-muted-foreground">Status</Text>
              <View className="flex-row items-center gap-2">
                <View
                  className={`h-2 w-2 rounded-full ${wallet.isActive ? 'bg-green-500' : 'bg-gray-400'}`}
                />
                <Text className="font-medium text-foreground">
                  {wallet.isActive ? 'Active' : 'Inactive'}
                </Text>
              </View>
            </View>

            <View className="flex-row justify-between border-b border-border py-3">
              <Text className="text-muted-foreground">Currency</Text>
              <Text className="font-medium text-foreground">{wallet.currency.toUpperCase()}</Text>
            </View>

            <View className="flex-row justify-between border-b border-border py-3">
              <Text className="text-muted-foreground">Transactions</Text>
              <Text className="font-medium text-foreground">
                {wallet.transactionsHistoryIds.length}
              </Text>
            </View>

            {wallet.lastTransactionDate && (
              <View className="flex-row items-center justify-between py-3">
                <View className="flex-row items-center gap-2">
                  <Clock size={16} color="#6B7280" />
                  <Text className="text-muted-foreground">Last Transaction</Text>
                </View>
                <Text className="ml-2 flex-1 text-right font-medium text-foreground">
                  {formatDate(wallet.lastTransactionDate)}
                </Text>
              </View>
            )}
          </View>
        </Card>

        {/* Transaction History Placeholder */}
        <Card className="p-6">
          <Text className="mb-4 text-lg font-semibold text-foreground">Recent Transactions</Text>
          {wallet.transactionsHistoryIds.length === 0 ? (
            <View className="items-center py-8">
              <TrendingUp size={40} color="#D1D5DB" />
              <Text className="mt-3 text-center text-muted-foreground">No transactions yet</Text>
              <Text className="mt-1 text-center text-sm text-muted-foreground">
                Your transaction history will appear here
              </Text>
            </View>
          ) : (
            <Text className="text-muted-foreground">
              {wallet.transactionsHistoryIds.length} transaction(s) available
            </Text>
          )}
        </Card>
      </View>
    </RefreshableScrollView>
  );
};

export default WalletPage;
