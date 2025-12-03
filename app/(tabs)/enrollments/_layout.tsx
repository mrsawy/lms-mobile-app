import { Stack } from 'expo-router';
import ToggleTheme from '@/components/molecules/theme-toggle';

export default function MyCoursesLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerBackTitle: 'Back',
        headerRight: () => <ToggleTheme />,
      }}>
      <Stack.Screen
        name="index"
        options={{
          title: 'My Courses',
        }}
      />
      <Stack.Screen
        name="[enrollmentId]/index"
        options={{
          title: 'Course Details',
          presentation: 'card', // or 'modal' for modal presentation
        }}
      />
      <Stack.Screen
        name="[enrollmentId]/[contentId]/index"
        options={{
          title: 'Single Content',
          presentation: 'card', // or 'modal' for modal presentation
        }}
      />
    </Stack>
  );
}
