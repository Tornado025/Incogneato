export type FontStyle = {
    fontFamily: string
    fontWeight:
        | "normal"
        | "bold"
        | "100"
        | "200"
        | "300"
        | "400"
        | "500"
        | "600"
        | "700"
        | "800"
        | "900"
}

export type Theme = {
    dark: boolean
    colors: {
        primary: string
        onPrimary: string
        contrastOnPrimary: string
        background: string
        card: string
        disabled: string
        disabledLight: string
        disabledDark: string
        disabledText: string
        disabledTextThemeResponsive: string
        text: string
        border: string
        notification: string
        darkPrimary: string
        shadowColor: string
    }
    fonts: {
        regular: FontStyle
        medium: FontStyle
        bold: FontStyle
        heavy: FontStyle
    }
}

const PlusJakartaSans = {
    regular: {
        fontFamily: "PlusJakartaSans_400Regular",
        fontWeight: "400",
    },
    medium: {
        fontFamily: "PlusJakartaSans_500Medium",
        fontWeight: "500",
    },
    bold: {
        fontFamily: "PlusJakartaSans_600SemiBold",
        fontWeight: "600",
    },
    heavy: {
        fontFamily: "PlusJakartaSans_700Bold",
        fontWeight: "700",
    },
}

export const LightTheme: Theme = {
    dark: false,
    colors: {
        primary: "#10B981",
        onPrimary: "#ffffff",
        contrastOnPrimary: "#000000",
        darkPrimary: "#047857",
        background: "#f0fdf4",
        card: "#ffffff",
        disabled: "#f3f3f3",
        disabledLight: "#d7d7d7",
        disabledDark: "#272727",
        disabledText: "#989898",
        disabledTextThemeResponsive: "#4f4f4f",
        text: "#064e3b",
        border: "#bbf7d0",
        notification: "#ef4444",
        shadowColor: "#000000",
    },
    // @ts-ignore
    fonts: PlusJakartaSans,
}

export const DarkTheme: Theme = {
    dark: true,
    colors: {
        primary: "#34d399",
        onPrimary: "#ffffff",
        contrastOnPrimary: "#000000",
        darkPrimary: "#059669",
        background: "#0a1e13",
        card: "#1a2e23",
        disabled: "#1c2d23",
        disabledLight: "#d7d7d7",
        disabledDark: "#272727",
        disabledText: "#989898",
        disabledTextThemeResponsive: "#a7f3d0",
        text: "#d1fae5",
        border: "#2d5a40",
        notification: "#f87171",
        shadowColor: "#000000",
    },
    // @ts-ignore
    fonts: PlusJakartaSans,
}
