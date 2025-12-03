// BrowsePage.tsx
import React, { useState } from 'react';
import { View } from 'react-native';
import { Text } from '@/components/atoms/text';
import { Button } from '@/components/atoms/button';
import CoursesTab from '@/components/organs/courses/browse-tabs/CoursesTab';

type TabType = 'courses' | 'organizations' | 'instructors';

const BrowsePage = () => {
  const [activeTab, setActiveTab] = useState<TabType>('courses');

  const renderTabContent = () => {
    switch (activeTab) {
      case 'courses':
        return <CoursesTab />;
      // case 'organizations':
      //   return <OrganizationsTab />;
      // case 'instructors':
      //   return <InstructorsTab />;
      default:
        return null;
    }
  };

  return (
    <View className="flex-1">
      {/* Header */}
      <View className="p-5 border-b border-border">
        <Text className="text-base text-muted-foreground">
          Discover courses, organizations, and instructors 🕵️
        </Text>
      </View>

      {/* Tab Navigation */}
      <View className="flex-row px-4 py-3 gap-2 border-b border-border">
        <Button
          variant={activeTab === 'courses' ? 'default' : 'ghost'}
          onPress={() => setActiveTab('courses')}
          className="flex-1">
          <Text
            className={
              activeTab === 'courses' ? 'text-primary-foreground' : 'text-muted-foreground'
            }>
            Courses
          </Text>
        </Button>

        <Button
          variant={activeTab === 'organizations' ? 'default' : 'ghost'}
          onPress={() => setActiveTab('organizations')}
          className="flex-1">
          <Text
            className={
              activeTab === 'organizations' ? 'text-primary-foreground' : 'text-muted-foreground'
            }>
            Organizations
          </Text>
        </Button>

        <Button
          variant={activeTab === 'instructors' ? 'default' : 'ghost'}
          onPress={() => setActiveTab('instructors')}
          className="flex-1">
          <Text
            className={
              activeTab === 'instructors' ? 'text-primary-foreground' : 'text-muted-foreground'
            }>
            Instructors
          </Text>
        </Button>
      </View>

      {/* Tab Content */}
      {renderTabContent()}
    </View>
  );
};

export default BrowsePage;