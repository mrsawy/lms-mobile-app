// app/(modals)/filters.tsx
import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Text } from '@/components/atoms/text';
import { Button } from '@/components/atoms/button';
import { Input } from '@/components/atoms/input';
import RNPickerSelect from 'react-native-picker-select';
import { Label } from '@/components/atoms/label';
import { useFilteredCategories } from '@/lib/hooks/categories.hook';
import { Currency } from '@/lib/constants/currency.enum';
import { BillingCycle } from '@/lib/constants/billing-cycle.enum';
import { ICourseFilters } from '@/lib/types/course/ICourse-filters.interface';
import { X } from 'lucide-react-native';
import SearchableSelect from '../../searghable-select';
import { THEME } from '@/lib/theme';
import { useColorScheme } from 'nativewind';

interface FiltersModalProps {
  filters?: ICourseFilters;
  onApply: (filters: ICourseFilters) => void;
  onClose?: () => void;
  modalIsOpen?: boolean;
}

export default function FiltersModal({
  filters,
  onApply,
  onClose,
  modalIsOpen,
}: FiltersModalProps) {
  // const { colorScheme } = useColorScheme();
  // const isDarkColorScheme = colorScheme === 'dark';
  const [localFilters, setLocalFilters] = useState<ICourseFilters>(
    filters || {
      priceCurrency: Currency.EGP,
      page: 1,
      limit: 10,
      billingCycle: BillingCycle.MONTHLY,
    }
  );
  const [categorySearch, setCategorySearch] = useState('');

  const {
    data: filteredCategories,
    isLoading,
    isError,
    isSuccess,
    error,
  } = useFilteredCategories({ search: categorySearch });
  
  useEffect(() => {
    if (filters) {
      setLocalFilters(filters);
    }
  }, [filters]);

  const handleApply = () => {
    onApply(localFilters);
    onClose?.();
  };

  const handleReset = () => {
    const resetFilters: ICourseFilters = {
      priceCurrency: Currency.EGP,
      page: 1,
      limit: 10,
      billingCycle: BillingCycle.MONTHLY,
    };
    setLocalFilters(resetFilters);
  };

  const { colorScheme } = useColorScheme();
  const isDarkMode = colorScheme == 'dark';

  return (
    <View className="flex-1 bg-primary-foreground pb-7 pt-12">
      {/* Header */}
      <View className="mx-4 mb-3 flex-row items-center justify-between">
        <Text className="text-xl font-semibold">Filters</Text>
        <Button variant="outline" className="p-3" onPress={onClose}>
          <X size={18} />
        </Button>
      </View>

      {/* Scrollable Content */}
      <ScrollView className="mt-2 flex-1" showsVerticalScrollIndicator={false}>
        {/* Billing Cycle */}
        <View className="mx-4 mb-6">
          <Label nativeID="billingCycle" className="mb-3">
            Billing Cycle
          </Label>
          <View className="flex-row gap-2">
            {Object.values(BillingCycle).map((cycle) => (
              <Button
                key={cycle}
                variant={localFilters.billingCycle === cycle ? 'default' : 'outline'}
                onPress={() => setLocalFilters((prev) => ({ ...prev, billingCycle: cycle }))}
                className="flex-1">
                <Text
                  className={localFilters.billingCycle === cycle ? 'text-primary-foreground' : ''}>
                  {cycle === BillingCycle.ONE_TIME ? 'One-Time' : cycle}
                </Text>
              </Button>
            ))}
          </View>
        </View>

        {/* Price Range */}
        <View className="mb-6">
          <Label nativeID="priceRange" className="mx-4 mb-3">
            Price Range ({localFilters.priceCurrency || Currency.EGP})
          </Label>

          <View className="mx-4 mb-3 flex-row gap-3">
            <View className="flex-1">
              <Label className="mb-1 text-xs text-muted-foreground">Min</Label>
              <Input
                placeholder="0"
                value={localFilters.minPrice?.toString() || ''}
                onChangeText={(text) =>
                  setLocalFilters((prev) => ({
                    ...prev,
                    minPrice: text ? Number(text) : undefined,
                  }))
                }
                keyboardType="numeric"
              />
            </View>

            <View className="flex-1">
              <Label className="mb-1 text-xs text-muted-foreground">Max</Label>
              <Input
                placeholder="5000"
                value={localFilters.maxPrice?.toString() || ''}
                onChangeText={(text) =>
                  setLocalFilters((prev) => ({
                    ...prev,
                    maxPrice: text ? Number(text) : undefined,
                  }))
                }
                keyboardType="numeric"
              />
            </View>

            <View className="flex-1">
              <Label>Currency</Label>
              <RNPickerSelect
                onValueChange={(value) =>
                  setLocalFilters((prev) => ({
                    ...prev,
                    priceCurrency: value as Currency,
                  }))
                }
                value={localFilters.priceCurrency}
                placeholder={{ label: 'Select Currency', value: null }}
                items={Object.values(Currency).map((currency) => ({
                  label: currency,
                  value: currency,
                }))}
                style={{
                  
                  inputAndroid: {
                    paddingVertical: 9,
                    paddingHorizontal: 14,
                    backgroundColor: THEME[colorScheme ?? 'light'].background,
                    borderWidth: 0.5,
                    borderColor: THEME[colorScheme ?? 'light'].border,
                    borderRadius: 3,
                    color: THEME[colorScheme ?? 'light'].foreground,
                  },
                  inputIOS: {
                    paddingVertical: 9,
                    paddingHorizontal: 14,
                    backgroundColor: THEME[colorScheme ?? 'light'].input,
                    borderWidth: 1,
                    borderColor: THEME[colorScheme ?? 'light'].border,
                    borderRadius: 3,
                    color: THEME[colorScheme ?? 'light'].foreground,
                  },
                  placeholder: {
                    color: THEME[colorScheme ?? 'light'].mutedForeground,
                  },
                  viewContainer: {
                    backgroundColor: THEME[colorScheme ?? 'light'].background,
                    // borderWidth: 1,
                    borderColor: THEME[colorScheme ?? 'light'].border,
                    // height: 500,
                    // borderRadius: 10,
                  },
                  
                }}
                useNativeAndroidPickerStyle={false}
              />
            </View>
          </View>
        </View>

        <View className="mx-4 mb-6">
          <Label className="mb-2">Category</Label>

          <SearchableSelect
            data={
              !filteredCategories
                ? []
                : (filteredCategories.pages.flatMap((page: any) => page?.docs || []) || [])?.map(
                    (category) => ({
                      label: category.name,
                      value: category._id,
                    })
                  ) || []
            }
            value={localFilters.selectedCategory}
            onSelect={(label) => {
              setLocalFilters((prev) => ({ ...prev, selectedCategory: label }));
            }}
            onSearch={async (search) => {
              setCategorySearch(search);
            }}
            isLoading={isLoading}
          />
        </View>

        {/* Rating Filter */}
        <View className="mx-4 mb-6">
          <Label className="mb-3">Minimum Rating</Label>
          <View className="flex-row gap-2">
            {[3, 4, 5].map((rating) => (
              <Button
                key={rating}
                variant={localFilters.minRating === rating ? 'default' : 'outline'}
                onPress={() =>
                  setLocalFilters((prev) => ({
                    ...prev,
                    minRating: prev.minRating === rating ? undefined : rating,
                  }))
                }
                className="flex-1">
                <Text
                  className={localFilters.minRating === rating ? 'text-primary-foreground' : ''}>
                  {rating}+ ⭐
                </Text>
              </Button>
            ))}
          </View>
        </View>

        {/* Modules Filter */}
        <View className="mx-4 mb-6">
          <Label className="mb-3">Minimum Modules</Label>
          <Input
            placeholder="e.g., 5"
            value={localFilters.minModules?.toString() || ''}
            onChangeText={(text) =>
              setLocalFilters((prev) => ({
                ...prev,
                minModules: text ? Number(text) : undefined,
              }))
            }
            keyboardType="numeric"
          />
        </View>
      </ScrollView>

      {/* Footer */}
      <View className="mx-4 flex-row gap-3 py-4">
        <Button variant="outline" onPress={handleReset} className="flex-1">
          <Text>Reset</Text>
        </Button>

        <Button onPress={handleApply} className="flex-[2]">
          <Text className="text-primary-foreground">Apply Filters</Text>
        </Button>
      </View>
    </View>
  );
}
