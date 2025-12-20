import styled from "styled-components/native"
import { Theme } from "./theme"

export const CardBase = styled.View<{ theme: Theme }>`
    background-color: ${({ theme }) => theme.colors.card};
    border-radius: 8px;
    padding: 16px;
    shadow-color: ${({ theme }) => theme.colors.shadowColor};
    shadow-offset: 0px 2px;
    shadow-opacity: 0.15;
    shadow-radius: 4px;
    elevation: 5;
    display: flex;
    flex-direction: column;
    gap: 8px;
`

export const CardRow = styled.View<{ theme: Theme }>`
    display: flex;
    flex-direction: row;
    gap: 4px;
    align-items: center;
    flex-wrap: wrap;
`
