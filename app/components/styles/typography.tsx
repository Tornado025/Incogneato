import styled from "styled-components/native"
import { Theme } from "./theme"

export const BaseText = styled.Text.attrs({
    selectable: true,
})<{ theme: Theme }>`
    font-family: ${({ theme }: { theme: Theme }) =>
        theme.fonts.regular.fontFamily};
    font-size: 16px;
    color: ${({ theme }: { theme: Theme }) => theme.colors.text};
`

export const LabelText = styled(BaseText)`
    font-size: 16px;
`

export const LinkText = styled(BaseText)`
    font-size: 18px;
    color: ${({ theme }: { theme: Theme }) => theme.colors.primary};
    text-decoration: underline;
`

export const UnderlineText = styled(BaseText)`
    text-decoration: underline;
`

export const DangerText = styled(BaseText)`
    color: ${({ theme }: { theme: Theme }) => theme.colors.notification};
`

export const Heading1Text = styled(BaseText)`
    font-family: ${({ theme }: { theme: Theme }) =>
        theme.fonts.bold.fontFamily};
    font-size: 24px;
    color: ${({ theme }: { theme: Theme }) => theme.colors.text};
`

export const Heading2Text = styled(BaseText)`
    font-family: ${({ theme }: { theme: Theme }) =>
        theme.fonts.bold.fontFamily};
    font-size: 20px;
    color: ${({ theme }: { theme: Theme }) => theme.colors.text};
`

export const Heading3Text = styled(BaseText)`
    font-family: ${({ theme }: { theme: Theme }) =>
        theme.fonts.bold.fontFamily};
    font-size: 18px;
    color: ${({ theme }: { theme: Theme }) => theme.colors.text};
`

export const Heading4Text = styled(BaseText)`
    font-family: ${({ theme }: { theme: Theme }) =>
        theme.fonts.bold.fontFamily};
    font-size: 16px;
    color: ${({ theme }: { theme: Theme }) => theme.colors.text};
`

export const BoldText = styled(BaseText)`
    font-family: ${({ theme }: { theme: Theme }) =>
        theme.fonts.bold.fontFamily};
    color: ${({ theme }: { theme: Theme }) => theme.colors.text};
`

export const HeaderText = styled(BaseText)`
    color: ${({ theme }: { theme: Theme }) => theme.colors.onPrimary};
    font-size: 28px;
    font-family: ${({ theme }: { theme: Theme }) =>
        theme.fonts.bold.fontFamily};
    font-weight: ${({ theme }: { theme: Theme }) =>
        theme.fonts.bold.fontWeight};
    text-align: right;
`
