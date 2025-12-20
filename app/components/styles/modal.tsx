import {
    Keyboard,
    KeyboardAvoidingView,
    Modal,
    Platform,
    StyleProp,
    TouchableWithoutFeedback,
    ViewStyle,
} from "react-native"
import styled, { useTheme } from "styled-components/native"
import { CardBase } from "./card"
import { Input } from "./input"
import { Theme } from "./theme"
import { BaseText } from "./typography"

export const ModalContent = styled(CardBase)<{ theme: Theme }>`
    padding: 24px;
    width: 80%;
`

export const ModalBackdrop = styled(KeyboardAvoidingView).attrs<{
    theme: Theme
}>({
    behavior: Platform.OS === "ios" ? "padding" : "height",
    contentContainerStyle: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
})`
    height: 100%;
    width: 100%;
    background-color: ${({ theme }) => theme.colors.shadowColor}18;
`

export const ModalInput = styled(Input)`
    padding: 16px 16px;
`

export function ModalWithContent({
    children,
    visible,
    onClose,
    style,
}: {
    children: React.ReactNode
    visible: boolean
    onClose: () => void
    style?: StyleProp<ViewStyle>
}) {
    const theme = useTheme() as Theme

    return (
        <Modal
            transparent={true}
            visible={visible}
            animationType="fade"
            style={[
                {
                    flex: 1,
                    justifyContent: "center",
                    height: "100%",
                },
            ]}
        >
            <TouchableWithoutFeedback
                onPress={() => {
                    Keyboard.dismiss()
                    onClose()
                }}
            >
                <KeyboardAvoidingView
                    style={[
                        {
                            flex: 1,
                            justifyContent: "center",
                            alignItems: "center",
                            backgroundColor: `${theme.colors.shadowColor}18`,
                        },
                        style,
                    ]}
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                >
                    <ModalContent>{children}</ModalContent>
                </KeyboardAvoidingView>
            </TouchableWithoutFeedback>
        </Modal>
    )
}

export function ModalWithContentNoDismiss({
    children,
    visible,
    style,
}: {
    children: React.ReactNode
    visible: boolean
    style?: StyleProp<ViewStyle>
}) {
    const theme = useTheme() as Theme

    return (
        <Modal
            transparent={true}
            visible={visible}
            animationType="fade"
            style={[
                {
                    flex: 1,
                    justifyContent: "center",
                    height: "100%",
                },
            ]}
        >
            <ModalBackdrop
                style={{
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center",
                    backgroundColor: `${theme.colors.shadowColor}18`,
                }}
            >
                <ModalContent style={style}>{children}</ModalContent>
            </ModalBackdrop>
        </Modal>
    )
}

export const ModalItem = styled.TouchableOpacity`
    display: flex;
    flex-direction: column;
`

export const ModalItemLink = styled(BaseText)<{ theme: Theme }>`
    /* text-decoration: underline; */
    color: ${({ theme }) => theme.colors.primary};
    text-decoration-color: ${({ theme }) => theme.colors.primary};
`
