import { View, Text, TouchableOpacity } from 'react-native';
import React, { useMemo, useState } from 'react';
import { BarChart2, User, Lock, Heart, Info, LogOut } from 'lucide-react-native';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/atoms/dialog';
import { Button } from '@/components/atoms/button';
import { useAuthStore } from '@/lib/store/auth.store';
import { useColorScheme } from 'nativewind';
import { THEME } from '@/lib/theme';

const Settings = () => {
  const [logoutModalIsOpen, setLogoutModalIsOpen] = useState(false);

  const settingsData = useMemo(
    () => [
      {
        id: '6',
        title: 'Progress Reports',
        description: 'Progress Analyzes And Reports',
        icon: BarChart2,
        onClick: () => {},
      },
      {
        id: '1',
        title: 'Profile',
        description: 'Manage your profile settings',
        icon: User,
        onClick: () => {},
      },
      {
        id: 'd1',
        title: 'Change Password',
        description: 'Manage your profile settings',
        icon: Lock,
        onClick: () => {},
      },
      {
        id: '2',
        title: 'Favorites',
        description: 'Customize Favorites For Later',
        icon: Heart,
        onClick: () => {},
      },
      {
        id: '3',
        title: 'About Us',
        description: 'About The Company',
        icon: Info,
        onClick: () => {},
      },
      {
        id: '3d',
        title: 'Logout',
        description: 'Logout of your account',
        icon: LogOut,
        onClick: () => {
          setLogoutModalIsOpen(true);
        },
      },
    ],
    []
  );

  const { logOut } = useAuthStore();

  const { colorScheme } = useColorScheme();

  return (
    <View className="p-5">
      {settingsData.map((item) => {
        const Icon = item.icon;

        return (
          <TouchableOpacity
            key={item.id}
            className="flex-row items-center gap-4 border-b py-4"
            onPress={item.onClick}>
            <Icon size={22} color={THEME[colorScheme || 'light'].mutedForeground} />
            <View>
              <Text className="text-base font-semibold text-muted-foreground">{item.title}</Text>
              <Text className="text-sm">{item.description}</Text>
            </View>
          </TouchableOpacity>
        );
      })}

      <Dialog open={logoutModalIsOpen} onOpenChange={setLogoutModalIsOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-lg">Logout</DialogTitle>
            <DialogDescription>Are You Sure You wanna Logout? (can't be undone)</DialogDescription>
          </DialogHeader>

          {/*  */}

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">
                <Text>Cancel</Text>
              </Button>
            </DialogClose>
            <Button
              onPress={() => {
                setLogoutModalIsOpen(false); // close dialog FIRST
                setTimeout(() => {
                  logOut(); // then logout
                }, 100); // small delay so modal unmounts safely
              }}>
              <Text>Logout</Text>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </View>
  );
};

export default Settings;
