import { JSX, RefAttributes, useEffect, useRef } from "react"
import { Keyboard, TextInput, TextInputProps } from "react-native"
import styled, { ExecutionProps } from "styled-components/native"
import { FastOmit, Substitute } from "styled-components/native/dist/types"
import { Theme } from "./theme"

export const StyledInput = styled(TextInput).attrs<{
    theme: Theme
    padding?: string
}>({
    placeholderTextColor: "gray",
})`
    padding: ${({ padding }) => padding || "16px 16px"};
    border: solid 1px ${({ theme }: { theme: Theme }) => theme.colors.primary};
    border-radius: 8px;
    background-color: ${({ theme }: { theme: Theme }) => theme.colors.card};
    color: ${({ theme }: { theme: Theme }) => theme.colors.text};
    font-size: 16px;
    font-family: ${({ theme }: { theme: Theme }) =>
        theme.fonts.regular.fontFamily};
`

export const DisabledInput = styled(Input)<{ theme: Theme }>`
    background-color: ${({ theme }: { theme: Theme }) => theme.colors.disabled};
    color: ${({ theme }: { theme: Theme }) => theme.colors.text};
    font-family: ${({ theme }: { theme: Theme }) =>
        theme.fonts.bold.fontFamily};
    font-weight: ${({ theme }: { theme: Theme }) =>
        theme.fonts.bold.fontWeight};
`

export const SearchInputButton = styled.TouchableOpacity<{
    theme: Theme
    padding?: string
}>`
    padding: ${({ padding }) => padding || "16px 16px"};
    border: solid 1px ${({ theme }: { theme: Theme }) => theme.colors.primary};
    border-radius: 8px;
    background-color: ${({ theme }: { theme: Theme }) => theme.colors.card};
    color: ${({ theme }: { theme: Theme }) => theme.colors.text};
    font-size: 16px;
    font-family: ${({ theme }: { theme: Theme }) =>
        theme.fonts.regular.fontFamily};
    display: flex;
    flex-direction: column;
`

export const SearchInputButtonText = styled.Text<{ theme: Theme }>`
    color: ${({ theme }: { theme: Theme }) => theme.colors.text};
    font-size: 16px;
    font-family: ${({ theme }: { theme: Theme }) =>
        theme.fonts.medium.fontFamily};
    font-weight: ${({ theme }: { theme: Theme }) =>
        theme.fonts.medium.fontWeight};
    text-align: left;
`

export function Input(
    props: JSX.IntrinsicAttributes &
        FastOmit<
            Substitute<
                FastOmit<
                    Substitute<
                        Substitute<
                            TextInputProps & RefAttributes<TextInput>,
                            TextInputProps & RefAttributes<TextInput>
                        >,
                        { theme: Theme }
                    >,
                    never
                >,
                FastOmit<{}, never>
            >,
            keyof ExecutionProps
        > &
        FastOmit<ExecutionProps, "as" | "forwardedAs"> & {
            as?: void | undefined
            forwardedAs?: void | undefined
        },
) {
    const inputRef = useRef<TextInput>(null)
    const lastTapRef = useRef(0)

    useEffect(() => {
        const sub = Keyboard.addListener("keyboardDidHide", () => {
            setTimeout(() => {
                requestAnimationFrame(() => {
                    if (inputRef.current?.isFocused()) {
                        console.log("Android re-focused, forcing blur")
                        inputRef.current.blur()
                    }
                })
            }, 250)
        })
        return () => sub.remove()
    }, [])

    useEffect(() => {
        const hideSubscription = Keyboard.addListener("keyboardDidHide", () => {
            Keyboard.dismiss()
        })
        return () => {
            hideSubscription.remove()
        }
    }, [])

    return (
        <StyledInput
            ref={inputRef}
            onFocus={() => {
                const now = Date.now()
                const timeSinceTap = now - lastTapRef.current
                if (timeSinceTap < 500) {
                    // Phantom focus event, not triggered by user tap
                    inputRef.current?.blur()
                    // console.log("Blocked phantom re-focus")
                } else {
                    // console.log("FOCUS GAINED by user")
                }
            }}
            onBlur={() => {
                // console.log("FOCUS LOST")
            }}
            {...props}
        />
    )
}
