import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from 'styled-components/native';
import { Theme } from './styles/theme';
import { HeaderText } from './styles/typography';

export default function Header({
  title,
  isHomeScreen,
  showBack = false,
}: {
  title: React.ReactNode;
  isHomeScreen?: boolean;
  showBack?: boolean;
}) {
  const theme = useTheme() as Theme;
  const router = useRouter();
  const insets = useSafeAreaInsets();

  console.log(theme.colors.background)

  return (
    <View
      style={{
        padding: 8,
        paddingTop: insets.top + 16,
        paddingLeft: insets.left + 16,
        paddingRight: insets.right + 16 + 8,
        paddingBottom: 16,
        backgroundColor: theme.colors.primary,
        elevation: 3,
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        shadowColor: theme.colors.shadowColor,
        shadowOffset: {
          width: 0,
          height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 10,
      }}
    >
      {showBack ? (
        <Pressable onPress={() => router.back()}>
          <MaterialIcons
            name="arrow-back"
            size={24}
            style={{ padding: 8 }}
            color={theme.colors.onPrimary}
          />
        </Pressable>
      ) : (
        <View style={{ width: 40 }} />
      )}
      <HeaderText>{title}</HeaderText>
      <View style={{ width: 40 }} />
    </View>
  );
}
