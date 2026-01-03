import { Redirect, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { getAllUsers } from '../db/users';
import { useAuthStore } from '../store/auth';

export default function Index() {
  const router = useRouter();
  const { signIn } = useAuthStore();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    checkForExistingUser();
  }, []);

  const checkForExistingUser = async () => {
    try {
      const users = await getAllUsers();
      
      if (users && users.length > 0) {
        // User exists, sign them in and redirect to home
        const user = users[0]; // Get the first user
        await signIn(user.id);
        router.replace('/(tabs)/home');
      } else {
        // No user exists, redirect to signup
        router.replace('/signup');
      }
    } catch (error) {
      console.error('Error checking for user:', error);
      // On error, default to signup
      router.replace('/signup');
    } finally {
      setIsChecking(false);
    }
  };

  // Show loading while checking
  if (isChecking) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return null;
}
