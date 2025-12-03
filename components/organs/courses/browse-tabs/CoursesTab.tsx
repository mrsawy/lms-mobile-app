// tabs/CoursesTab.tsx
import React, { useState, useEffect } from 'react';
import { View, FlatList, ActivityIndicator, Modal, RefreshControl } from 'react-native';
import { Text } from '@/components/atoms/text';
import { Input } from '@/components/atoms/input';
import { Button } from '@/components/atoms/button';
import { Badge } from '@/components/atoms/badge';
import { Currency } from '@/lib/constants/currency.enum';
import { BillingCycle } from '@/lib/constants/billing-cycle.enum';
import { ICourseFilters } from '@/lib/types/course/ICourse-filters.interface';
import CourseCard from '../course-card';
import { useCourses } from '@/lib/hooks/courses.hook';
import { Search, SlidersHorizontal, X } from 'lucide-react-native';
import FiltersModal from './course-filters';
import NetInfo from '@react-native-community/netinfo';
import { FlashList } from '@shopify/flash-list';

const CoursesTab = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [filters, setFilters] = useState<ICourseFilters>({
    priceCurrency: Currency.EGP,
    page: 1,
    limit: 10,
    billingCycle: BillingCycle.MONTHLY,
  });

  const {
    data,
    isLoading,
    error,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useCourses(filters);

  const handleSearch = (text: string) => {
    setSearchTerm(text);
    setFilters((prev) => ({ ...prev, search: text, page: 1 }));
  };

  const handleApplyFilters = (newFilters: ICourseFilters) => {
    setFilters({ ...newFilters, search: searchTerm });
    setShowFilters(false);
  };

  const removeFilter = (filterKey: keyof ICourseFilters) => {
    setFilters((prev) => {
      const updated = { ...prev };
      delete updated[filterKey];
      return updated;
    });
  };

  const onRefresh = async () => {
    setRefreshing(true);

    try {
      const state = await NetInfo.fetch();
      const isOnline = state.isConnected;

      if (!isOnline) {
        console.log('Offline → Skipping refetch, using cached data.');
        return; // ❗ Skip refetch
      }

      await refetch();
    } catch (error) {
      console.error('Error refreshing:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const renderCourse = ({ item }: any) => <CourseCard course={item} className="mx-1" />;

  const renderFooter = () => {
    if (!isFetchingNextPage) return null;
    return (
      <View className="items-center py-5">
        <ActivityIndicator size="small" />
      </View>
    );
  };

  const hasActiveFilters =
    filters.minPrice ||
    filters.maxPrice ||
    filters.selectedCategory ||
    filters.minRating ||
    filters.minModules;

  // Close modal when component unmounts
  useEffect(() => {
    return () => {
      setShowFilters(false);
    };
  }, []);

  return (
    <View className="flex-1">
      <FlashList
        contentContainerStyle={{
          paddingTop: 5,
          paddingBottom: 150,
          paddingHorizontal: 12,
          flexGrow: 1,
          borderWidth: 0,
        }}
        data={isLoading ? [] : data?.pages.flatMap((page: any) => page?.docs || []) || []}
        renderItem={renderCourse}
        numColumns={2}
        keyExtractor={(item: any) => item._id}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) fetchNextPage();
        }}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#888"
            colors={['#888']}
          />
        }
        ListHeaderComponent={
          <>
            {/* Search Bar */}
            <View className="flex-row gap-3 border-border p-4">
              <View className="flex-1 flex-row items-center gap-2 rounded-lg border border-border bg-background px-3 dark:bg-input">
                <Search className="text-muted-foreground" size={20} />
                <Input
                  placeholder="Search courses..."
                  value={searchTerm}
                  onChangeText={handleSearch}
                  className="flex-1 border-0"
                />
                {searchTerm.length > 0 && (
                  <Button variant="ghost" size="icon" onPress={() => handleSearch('')}>
                    <X className="text-muted-foreground" size={20} />
                  </Button>
                )}
              </View>

              <Button
                variant="outline"
                size="icon"
                onPress={() => setShowFilters(true)}
                className="dark:bg-input">
                <SlidersHorizontal size={20} />
              </Button>
            </View>

            {/* Active Filters */}
            {hasActiveFilters && (
              <View className="mb-2 border-b border-border py-3">
                <FlatList
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  data={Object.entries(filters).filter(
                    ([key, value]) =>
                      value !== undefined &&
                      [
                        'selectedCategory',
                        'minPrice',
                        'maxPrice',
                        'minRating',
                        'minModules',
                      ].includes(key)
                  )}
                  keyExtractor={([key]) => key}
                  renderItem={({ item: [key, value] }) => (
                    <Badge variant="secondary" className="mr-2 flex-row items-center gap-2">
                      <Text className="text-xs">
                        {key === 'selectedCategory' && String(value)}
                        {key === 'minPrice' && `Min: ${String(value)} ${filters.priceCurrency}`}
                        {key === 'maxPrice' && `Max: ${String(value)} ${filters.priceCurrency}`}
                        {key === 'minRating' && `${String(value)}+ ⭐`}
                        {key === 'minModules' && `${String(value)}+ modules`}
                      </Text>
                      <Button
                        variant="ghost"
                        size="icon"
                        onPress={() => removeFilter(key as keyof ICourseFilters)}
                        className="h-4 w-4">
                        <X size={12} />
                      </Button>
                    </Badge>
                  )}
                  contentContainerStyle={{ paddingHorizontal: 16 }}
                />
              </View>
            )}
          </>
        }
        ListFooterComponent={isLoading ? null : renderFooter}
        ListEmptyComponent={
          isLoading ? (
            <View className="flex-1 items-center justify-center py-32">
              <ActivityIndicator size="large" />
              <Text className="mt-4 text-muted-foreground">Loading courses...</Text>
            </View>
          ) : (
            <View className="flex-1 items-center justify-center py-32">
              <Search className="text-muted-foreground" size={64} />
              <Text className="mt-4 text-xl font-semibold">No courses found</Text>
              <Text className="mt-2 text-muted-foreground">Try adjusting your filters</Text>
            </View>
          )
        }
      />

      <Modal
        animationType="slide"
        presentationStyle="pageSheet"
        visible={showFilters}
        transparent={false}
        onRequestClose={() => setShowFilters(false)}>
        <FiltersModal
          filters={filters}
          onApply={handleApplyFilters}
          onClose={() => setShowFilters(false)}
          modalIsOpen={showFilters}
        />
      </Modal>
    </View>
  );
};

export default CoursesTab;
