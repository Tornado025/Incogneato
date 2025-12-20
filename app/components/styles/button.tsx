import styled from "styled-components/native"
import { Theme } from "./theme"

export const PrimaryButton = styled.TouchableOpacity<{ theme: Theme }>`
    padding: 12px 32px;
    border-radius: 8px;
    background-color: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.onPrimary};
    display: flex;
    align-items: center;
    justify-content: center;
    border: solid 2px ${({ theme }) => theme.colors.primary};
`

export const PrimaryButtonText = styled.Text<{ theme: Theme }>`
    font-family: ${({ theme }) => theme.fonts.bold.fontFamily};
    font-size: 18px;
    color: ${({ theme }) => theme.colors.onPrimary};
    text-align: center;
`

export const SecondaryButton = styled.TouchableOpacity<{ theme: Theme }>`
    padding: 12px 32px;
    border-radius: 8px;
    background-color: ${({ theme }) => theme.colors.onPrimary};
    color: ${({ theme }) => theme.colors.primary};
    display: flex;
    align-items: center;
    justify-content: center;
    border: solid 2px ${({ theme }) => theme.colors.primary};
`

export const SecondaryButtonText = styled.Text<{ theme: Theme }>`
    font-family: ${({ theme }) => theme.fonts.bold.fontFamily};
    font-size: 18px;
    color: ${({ theme }) => theme.colors.primary};
    text-align: center;
`

export const HugePrimaryButton = styled.TouchableOpacity<{ theme: Theme }>`
    width: 100%;
    padding: 24px;
    border-radius: 8px;
    background-color: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.onPrimary};
    display: flex;
    align-items: center;
    justify-content: center;
`

export const DisabledPrimaryButton = styled(PrimaryButton)`
    background-color: ${({ theme }) => theme.colors.disabledText};
    color: ${({ theme }) => theme.colors.text};
    border: solid 2px ${({ theme }) => theme.colors.disabledText};
`
