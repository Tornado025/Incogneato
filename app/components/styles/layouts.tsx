import { JSX } from "react"
import { Keyboard, Platform, Pressable } from "react-native"
import {
    KeyboardAwareScrollView,
    KeyboardAwareScrollViewProps,
} from "react-native-keyboard-aware-scroll-view"
import styled, { useTheme } from "styled-components/native"
import { Theme } from "./theme"

export function generateInsets(
    {
        top,
        bottom,
        left,
        right,
    }: {
        top: number
        bottom: number
        left: number
        right: number
    },
    padding = 0,
) {
    return {
        paddingTop: top + padding,
        paddingBottom: bottom + padding,
        paddingLeft: left + padding,
        paddingRight: right + padding,
    }
}

// export const PlainLayout = styled.KeyboardAvoidingView.attrs({
//     behavior: Platform.OS === "ios" ? "padding" : undefined,
// })<{ theme: Theme }>`
//     padding: 16px 32px;
//     height: 100%;
//     width: 100%;
//     display: flex;
//     flex-direction: column;
//     align-items: center;
//     justify-content: space-around;
//     text-align: center;
//     background-color: ${({ theme }) => theme.colors.primary};
// `

// import styled from "styled-components/native"
// import { Platform, KeyboardAvoidingView, ScrollView } from "react-native"

// export const PlainLayout = styled(KeyboardAvoidingView).attrs({
//     behavior: Platform.OS === "ios" ? "padding" : "height",
// })`
//     flex: 1;
//     height: 100%;
// `

export const PlainScrollLayout = styled(KeyboardAwareScrollView).attrs({
    contentContainerStyle: {
        minHeight: "100%",
        flexGrow: Platform.OS === "ios" ? 0 : 1,
        justifyContent: Platform.OS === "ios" ? "space-around" : "space-evenly",
        paddingHorizontal: Platform.OS === "ios" ? 32 : 16,
        paddingVertical: Platform.OS === "ios" ? 16 : 8,
        alignItems: "center",
        gap: Platform.OS === "ios" ? 8 : 16,
        paddingTop: Platform.OS === "ios" ? 16 : 24,
        paddingBottom: Platform.OS === "ios" ? 16 : 32,
    },
    keyboardShouldPersistTaps: "always",
    enableOnAndroid: true,
    enableAutomaticScroll: Platform.OS === "android",
    extraScrollHeight: Platform.OS === "android" ? 20 : 0,
})<{ theme: Theme }>`
    flex: 1;
    background-color: ${({ theme }) => theme.colors.background};
`

// export const ScreenLayout = styled(KeyboardAwareScrollView).attrs({
//     contentContainerStyle: {
//         padding: 32,
//         paddingHorizontal: 24,
//         paddingBottom: 64,
//         alignItems: "center",
//         justifyContent: "flex-start",
//         flexDirection: "column",
//         flexGrow: 1,
//         display: "flex",
//     },
//     keyboardShouldPersistTaps: "always",
// })<{ theme: Theme }>`
//     background-color: ${({ theme }) => theme.colors.background};
//     width: 100%;
//     flex: 1;
//     /* border: 10px solid red; */
// `

export function ScreenLayout(
    props: JSX.IntrinsicAttributes &
        JSX.IntrinsicClassAttributes<KeyboardAwareScrollView> &
        Readonly<KeyboardAwareScrollViewProps>,
) {
    const theme = useTheme() as Theme

    // return (
    // <TouchableWithoutFeedback
    //     onPress={() => {
    //         console.log("Dismissing keyboard")
    //         Keyboard.dismiss()
    //     }}
    //     accessible={false}
    // >
    return (
        <KeyboardAwareScrollView
            style={{
                flex: 1,
                backgroundColor: theme.colors.background,
                width: "100%",
            }}
            contentContainerStyle={{
                padding: 32,
                paddingHorizontal: 24,
                paddingBottom: 64,
                alignItems: "center",
                justifyContent: "flex-start",
                flexDirection: "column",
                flexGrow: 1,
                display: "flex",
            }}
            keyboardShouldPersistTaps="always"
            {...props}
        >
            <Pressable
                onPress={Keyboard.dismiss}
                style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    zIndex: -1,
                }}
            />
            {props.children}
        </KeyboardAwareScrollView>
    )
    // </TouchableWithoutFeedback>
    // )
}

export const Column = styled.View`
    display: flex;
    flex-direction: column;
    align-items: stretch;
    justify-content: center;
    gap: 8px;
    width: 100%;
`

export const ColumnNoWidth = styled.View`
    display: flex;
    flex-direction: column;
    gap: 8px;
`

export const RowSpaceBetween = styled.View`
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    width: 100%;
`

export const Row = styled.View`
    display: flex;
    flex-direction: row;
    align-items: center;
`

export const SmallGap = styled.View`
    height: 4px;
`

export const MediumGap = styled.View`
    height: 8px;
`

export const LargeGap = styled.View`
    height: 16px;
`

export const ExtraSmallGap = styled.View`
    height: 1px;
`
