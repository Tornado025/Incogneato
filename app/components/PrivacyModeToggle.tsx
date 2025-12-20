import React from 'react';
import { Switch } from 'react-native';
import styled, { useTheme } from 'styled-components/native';
import { Theme } from './styles/theme';
import { BaseText } from './styles/typography';

export type PrivacyMode = 'analytics' | 'marketing' | 'notifications';

interface PrivacyModeToggleProps {
  activeMode: PrivacyMode;
  onModeChange: (mode: PrivacyMode) => void;
  showTitle?: boolean;
  stackDescription?: boolean;
}

const ToggleRow = styled.View`
  flex-direction: row;
  align-items: center;
  padding: 16px;
  background-color: ${({ theme }) => theme.colors.cardBackground};
  border-radius: 12px;
  margin-bottom: 12px;
`;

const TextColumn = styled.View`
  flex: 1;
  margin-left: 12px;
`;

export default function PrivacyModeToggle({ 
  activeMode, 
  onModeChange,
  showTitle = true,
  stackDescription = false
}: PrivacyModeToggleProps) {
  const theme = useTheme() as Theme;

  const handleToggle = (option: PrivacyMode) => {
    onModeChange(option);
  };

  return (
    <>
      <ToggleRow>
        <Switch
          value={activeMode === "analytics"}
          onValueChange={() => handleToggle("analytics")}
          trackColor={{ true: theme.colors.primary }}
        />
        {stackDescription ? (
          <TextColumn>
            <BaseText style={{ color: '#FF4B4B', fontWeight: 'bold' }}>Red Mode</BaseText>
            <BaseText style={{ fontSize: 12, opacity: 0.7, marginTop: 2 }}>No data shared</BaseText>
          </TextColumn>
        ) : (
          <BaseText style={{ marginLeft: 12, flex: 1 }}>
            <BaseText style={{ color: '#FF4B4B', fontWeight: 'bold' }}>Red Mode        </BaseText>
            No data shared
          </BaseText>
        )}
      </ToggleRow>

      <ToggleRow>
        <Switch
          value={activeMode === "marketing"}
          onValueChange={() => handleToggle("marketing")}
          trackColor={{ true: theme.colors.primary }}
        />
        {stackDescription ? (
          <TextColumn>
            <BaseText style={{ color: '#FFD700', fontWeight: 'bold' }}>Yellow Mode</BaseText>
            <BaseText style={{ fontSize: 12, opacity: 0.7, marginTop: 2 }}>Food data is shared</BaseText>
          </TextColumn>
        ) : (
          <BaseText style={{ marginLeft: 12, flex: 1 }}>
            <BaseText style={{ color: '#FFD700', fontWeight: 'bold' }}>Yellow Mode  </BaseText>
            Food data is shared
          </BaseText>
        )}
      </ToggleRow>

      <ToggleRow>
        <Switch
          value={activeMode === "notifications"}
          onValueChange={() => handleToggle("notifications")}
          trackColor={{ true: theme.colors.primary }}
        />
        {stackDescription ? (
          <TextColumn>
            <BaseText style={{ color: '#4CAF50', fontWeight: 'bold' }}>Green Mode</BaseText>
            <BaseText style={{ fontSize: 12, opacity: 0.7, marginTop: 2 }}>All data is shared</BaseText>
          </TextColumn>
        ) : (
          <BaseText style={{ marginLeft: 12, flex: 1 }}>
            <BaseText style={{ color: '#4CAF50', fontWeight: 'bold' }}>Green Mode   </BaseText>
            All data is shared
          </BaseText>
        )}
      </ToggleRow>
    </>
  );
}
