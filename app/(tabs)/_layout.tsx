import { Tabs } from 'expo-router';
import ToggleTheme from '@/components/molecules/theme-toggle';
import { Home, Search, BookOpen, User2Icon, Wallet } from 'lucide-react-native'; // or your icon library
import TabBar from '@/components/molecules/tab-bar';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerRight: () => <ToggleTheme className="px-8" />,
      }}
      tabBar={(props) => <TabBar {...props} />}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          headerTitleStyle: { fontWeight: 'bold' },
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="browse"
        options={{
          title: 'Browse',
          tabBarIcon: ({ color, size }) => <Search size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="enrollments"
        options={{
          headerShown: false,
          title: 'My Courses',
          tabBarIcon: ({ color, size }) => <BookOpen size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="wallet"
        options={{
          title: 'Wallet',
          tabBarIcon: ({ color, size }) => <Wallet size={size} color={color} />,
        }}
      />

      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          // tabBarIcon: ({ color, size }) => <User2Icon size={size} color={color} />,
        }}
      />
      {/* <Tabs.Screen
        name="favorites"
        options={{
          title: 'Favorites',
          tabBarIcon: ({ color, size }) => <User2Icon size={size} color={color} />,
        }}
      /> */}
    </Tabs>
  );
}
