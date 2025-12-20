import MaterialIcons from "@expo/vector-icons/MaterialIcons"
import styled, { useTheme } from "styled-components/native"
import { Theme } from "./theme"
import { BaseText } from "./typography"

export const MultiselectInputContainer = styled.View<{ theme: Theme }>`
    flex-direction: row;
    flex-wrap: wrap;
`

export const MultiselectChip = styled.TouchableOpacity<{ theme: Theme }>`
    background-color: ${({ theme }: { theme: Theme }) => theme.colors.primary};
    padding: 8px 12px;
    border-radius: 8px;
    margin: 4px;
    display: flex;
    flex-direction: row;
    gap: 6px;
    align-items: center;
    border: solid 1px ${({ theme }: { theme: Theme }) => theme.colors.primary};
`

export const MultiselectChipText = styled(BaseText)<{ theme: Theme }>`
    color: ${({ theme }: { theme: Theme }) => theme.colors.onPrimary};
    font-size: 14px;
`

export const DeselectedMultiselectChip = styled(MultiselectChip)<{
    theme: Theme
}>`
    background-color: ${({ theme }: { theme: Theme }) => theme.colors.card};
    border: solid 1px ${({ theme }: { theme: Theme }) => theme.colors.text};
`

export const DeselectedMultiselectChipText = styled(MultiselectChipText)<{
    theme: Theme
}>`
    color: ${({ theme }: { theme: Theme }) => theme.colors.text};
`

export function SelectedMultiselectChip({
    children,
    onPress,
}: {
    children: React.ReactNode
    onPress: () => void
}) {
    const theme = useTheme() as Theme

    return (
        <MultiselectChip onPress={onPress}>
            <MultiselectChipText>{children}</MultiselectChipText>
            <MaterialIcons
                name="close"
                size={12}
                color={theme.colors.onPrimary}
            />
        </MultiselectChip>
    )
}
