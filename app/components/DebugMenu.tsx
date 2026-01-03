import React, { useState } from 'react';
import styled from 'styled-components/native';
import { Alert } from 'react-native';
import { deleteAllData, getAllDataForDebug } from '../db/users';
import { useAuthStore } from '../store/auth';
import { PrimaryButton, PrimaryButtonText, SecondaryButton, SecondaryButtonText } from './styles/button';
import { Column, MediumGap } from './styles/layouts';
import { ModalWithContent } from './styles/modal';
import { BaseText, Heading2Text } from './styles/typography';

interface DebugMenuProps {
  visible: boolean;
  onClose: () => void;
}

const DangerButton = styled.TouchableOpacity`
  padding: 14px 20px;
  border-radius: 8px;
  background-color: #dc2626;
  align-items: center;
`;

const DangerButtonText = styled(BaseText)`
  color: white;
  font-family: ${({ theme }) => theme.fonts.bold.fontFamily};
  font-size: 15px;
`;

const WarningText = styled(BaseText)`
  color: #dc2626;
  font-size: 13px;
  text-align: center;
  font-family: ${({ theme }) => theme.fonts.medium.fontFamily};
`;

export default function DebugMenu({ visible, onClose }: DebugMenuProps) {
  const { signOut } = useAuthStore();
  const [isResetting, setIsResetting] = useState(false);

  const handleLogDatabaseData = async () => {
    try {
      const data = await getAllDataForDebug();
      console.log('=== DATABASE DEBUG DATA ===');
      console.log(JSON.stringify(data, null, 2));
      console.log('=========================');
      Alert.alert('Success', 'Database data logged to console. Check your development tools.');
    } catch (error) {
      console.error('Error logging database data:', error);
      Alert.alert('Error', 'Failed to log database data');
    }
  };

  const handleResetAllData = () => {
    Alert.alert(
      '⚠️ Reset All Data',
      'This will DELETE ALL data from the database. This action cannot be undone.\n\nAre you absolutely sure?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Yes, Delete Everything',
          style: 'destructive',
          onPress: confirmResetAllData,
        },
      ]
    );
  };

  const confirmResetAllData = async () => {
    setIsResetting(true);
    try {
      const success = await deleteAllData();
      
      if (success) {
        Alert.alert(
          'Success',
          'All data has been deleted. The app will now restart.',
          [
            {
              text: 'OK',
              onPress: () => {
                signOut();
                onClose();
                // Force navigation to signup
                setTimeout(() => {
                  // The index.tsx will detect no users and redirect to signup
                }, 100);
              },
            },
          ]
        );
      } else {
        Alert.alert('Error', 'Failed to delete all data');
      }
    } catch (error) {
      console.error('Error resetting data:', error);
      Alert.alert('Error', 'Failed to reset data');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <ModalWithContent visible={visible} onClose={onClose}>
      <Column style={{ padding: 20 }}>
        <Heading2Text style={{ marginBottom: 20 }}>🛠️ Debug Tools</Heading2Text>

        <BaseText style={{ marginBottom: 20 }}>
          These tools are for debugging and development purposes only.
        </BaseText>

        <PrimaryButton onPress={handleLogDatabaseData} style={{ marginBottom: 12 }}>
          <PrimaryButtonText>📋 Log Database to Console</PrimaryButtonText>
        </PrimaryButton>

        <BaseText style={{ fontSize: 12, color: '#888', marginBottom: 20 }}>
          Prints all database tables to the console for inspection.
        </BaseText>

        <MediumGap />

        <WarningText style={{ marginBottom: 12 }}>
          ⚠️ DANGER ZONE ⚠️
        </WarningText>

        <DangerButton onPress={handleResetAllData} disabled={isResetting}>
          <DangerButtonText>
            {isResetting ? '🔄 Resetting...' : '🗑️ Reset All Data'}
          </DangerButtonText>
        </DangerButton>

        <BaseText style={{ fontSize: 12, color: '#888', marginTop: 8, textAlign: 'center' }}>
          This will delete ALL users, meals, goals, biomarkers, and settings.
        </BaseText>

        <MediumGap />
        <MediumGap />

        <SecondaryButton onPress={onClose}>
          <SecondaryButtonText>Close</SecondaryButtonText>
        </SecondaryButton>
      </Column>
    </ModalWithContent>
  );
}
