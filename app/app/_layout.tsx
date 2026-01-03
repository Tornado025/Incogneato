import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  useFonts,
} from "@expo-google-fonts/plus-jakarta-sans"
import {
  DarkTheme as NavDarkTheme,
  DefaultTheme as NavDefaultTheme,
  ThemeProvider as NavThemeProvider,
} from "@react-navigation/native"
import { Stack } from "expo-router"
import * as SplashScreen from "expo-splash-screen"
import { StatusBar } from "expo-status-bar"
import { useEffect } from "react"
import "react-native-reanimated"
import { ThemeProvider } from "styled-components/native"

import { DarkTheme, LightTheme } from "@/components/styles/theme"
import { useColorScheme } from "@/hooks/use-color-scheme"
import { GestureHandlerRootView } from "react-native-gesture-handler"
import { loadDatabaseOnAppStart } from "@/db/db"

SplashScreen.preventAutoHideAsync()

export const unstable_settings = {
	initialRouteName: "signup",
}

export default function RootLayout() {
	const colorScheme = useColorScheme()
	const styledTheme = colorScheme === "dark" ? DarkTheme : LightTheme

	const [fontsLoaded] = useFonts({
		PlusJakartaSans_400Regular,
		PlusJakartaSans_500Medium,
		PlusJakartaSans_600SemiBold,
		PlusJakartaSans_700Bold,
	})

	useEffect(() => {
		// Initialize database on app start
		loadDatabaseOnAppStart()
	}, [])

	useEffect(() => {
		if (fontsLoaded) {
			SplashScreen.hideAsync()
		}
	}, [fontsLoaded])

	if (!fontsLoaded) {
		return null
	}

	return (
		<GestureHandlerRootView>
			<ThemeProvider theme={styledTheme}>
				<NavThemeProvider value={colorScheme === "dark" ? NavDarkTheme : NavDefaultTheme}>
					<Stack>
						<Stack.Screen name="signup" options={{ headerShown: false }} />
						<Stack.Screen name="(tabs)" options={{ headerShown: false }} />
						<Stack.Screen name="add-meal" options={{ headerShown: false }} />
						<Stack.Screen name="edit-meal" options={{ headerShown: false }} />
						<Stack.Screen name="modal" options={{ presentation: "modal", title: "Modal" }} />
					</Stack>
					<StatusBar style="auto" />
				</NavThemeProvider>
			</ThemeProvider>
		</GestureHandlerRootView>
	)
}
