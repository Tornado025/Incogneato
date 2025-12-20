import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import styled, { useTheme } from 'styled-components/native';
import { HealthData, HealthDetailsForm } from '../components/HealthDetailsForm';
import PrivacyModeToggle, { PrivacyMode } from '../components/PrivacyModeToggle';
import { HugePrimaryButton, PrimaryButtonText } from '../components/styles/button';
import { Column, LargeGap, PlainScrollLayout } from '../components/styles/layouts';
import { Theme } from '../components/styles/theme';
import { BaseText, Heading1Text } from '../components/styles/typography';
import { useAuthStore } from '../store/auth';

const AppTitle = styled(Heading1Text)`
  font-size: 40px;
  text-align: center;
  margin-top: 60px;
  margin-bottom: 40px;
`;

const SectionTitle = styled(Heading1Text)`
  font-size: 24px;
  margin-bottom: 8px;
`;

export default function SignUpScreen() {
  const theme = useTheme() as Theme;
  const router = useRouter();
  const { signUp, isLoading } = useAuthStore();

  const [healthData, setHealthData] = useState<HealthData>({
    age: '',
    weight: '',
    height: '',
    sex: '',
    activityLevel: '',
    healthConditions: '',
  });

  const [privacyMode, setPrivacyMode] = useState<PrivacyMode>('analytics');

  const handleStartUsing = async () => {
    // No validation - just navigate
    try {
      // For now, just navigate to tabs
      // TODO: Save health data and privacy settings
      await signUp('user@example.com', 'password', 'User');
      router.push('/(tabs)/home');
    } catch (error) {
      console.error('Failed to get started:', error);
    }
  };

  return (
    <PlainScrollLayout>
      <Column style={{ paddingHorizontal: 16, paddingBottom: 40 }}>
        <AppTitle>IncognEatO 🥗</AppTitle>

        <SectionTitle>Your Health Profile</SectionTitle>
        <BaseText style={{ marginBottom: 16 }}>
          Tell us about yourself to personalize your experience
        </BaseText>

        <HealthDetailsForm
          healthData={healthData}
          setHealthData={setHealthData}
          isEditing={true}
          showTitle={false}
          showDescription={false}
        />

        <LargeGap />

        <SectionTitle>Privacy Settings</SectionTitle>
        <BaseText style={{ marginBottom: 16 }}>
          Control how your data is handled
        </BaseText>

        <PrivacyModeToggle
          activeMode={privacyMode}
          onModeChange={setPrivacyMode}
          showTitle={false}
          stackDescription={true}
        />

        <BaseText style={{ fontSize: 12, color: theme.colors.disabledText, marginBottom: 32 }}>
          Choose your preferred privacy level for data sharing
        </BaseText>

        <HugePrimaryButton onPress={handleStartUsing} disabled={isLoading}>
          <PrimaryButtonText style={{ fontSize: 18 }}>
            {isLoading ? 'Setting up...' : 'Start Using IncognEatO'}
          </PrimaryButtonText>
        </HugePrimaryButton>
      </Column>
    </PlainScrollLayout>
  );
}
