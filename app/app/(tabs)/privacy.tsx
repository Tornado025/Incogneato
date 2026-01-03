import React, { useEffect, useState } from 'react';
import styled, { useTheme } from 'styled-components/native';
import { Alert } from 'react-native';
import Header from '../../components/Header';
import PrivacyModeToggle, { PrivacyMode } from '../../components/PrivacyModeToggle';
import DebugMenu from '../../components/DebugMenu';
import { SecondaryButton, SecondaryButtonText } from '../../components/styles/button';
import { CardBase } from '../../components/styles/card';
import { Column, LargeGap, MediumGap, Row, ScreenLayout, SmallGap } from '../../components/styles/layouts';
import { Theme } from '../../components/styles/theme';
import { BaseText, Heading1Text, Heading2Text, BoldText } from '../../components/styles/typography';
import { useAuthStore } from '../../store/auth';
import { usePrivacyStore } from '../../store/privacy';
import { getRecentApiRequests } from '../../db/apiRequests';
import { ApiRequest } from '../../db/types';
import { deleteAllData } from '../../db/users';

// --- Styled Components ---

const AccordionContainer = styled(CardBase)`
	padding: 0px;
	overflow: hidden;
`

const AccordionHeader = styled.TouchableOpacity`
	padding: 16px;
	flex-direction: row;
	justify-content: space-between;
	align-items: center;
`

const AccordionContent = styled.View`
	padding: 16px;
	border-top-width: 1px;
	border-top-color: ${({ theme }) => theme.colors.border};
`

const ArrowText = styled.Text<{ color: string }>`
	font-size: 18px;
	color: ${({ color }) => color};
	width: 24px;
	text-align: center;
`

const BulletPoint = styled(Row)`
	margin-bottom: 8px;
	align-items: flex-start;
`

const Bullet = styled.Text`
	font-size: 16px;
	margin-right: 8px;
	color: ${({ theme }) => theme.colors.primary};
`

const BulletText = styled(BaseText)`
	flex: 1;
`

const UpdateDate = styled.Text`
	font-size: 14px;
	color: ${({ theme }) => theme.colors.disabledText};
	margin-top: 8px;
	font-style: italic;
`

const DangerButton = styled.TouchableOpacity`
  padding: 14px 20px;
  border-radius: 8px;
  background-color: #dc2626;
  align-items: center;
  margin-top: 8px;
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
  margin-bottom: 12px;
`;

const ApiLogTable = styled.View`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  overflow: hidden;
`;

const ApiLogRow = styled.View<{ isHeader?: boolean }>`
  flex-direction: row;
  padding: 12px;
  border-bottom-width: 1px;
  border-bottom-color: ${({ theme }) => theme.colors.border};
  background-color: ${({ theme, isHeader }) => isHeader ? theme.colors.surface : 'transparent'};
`;

const ApiLogCell = styled.View<{ flex: number }>`
  flex: ${({ flex }) => flex};
  padding-right: 8px;
`;

// --- Reusable Accordion Component ---

const Accordion = ({ title, children }: { title: string; children: React.ReactNode }) => {
	const [expanded, setExpanded] = useState(false)
	const theme = useTheme() as Theme

	return (
		<AccordionContainer>
			<AccordionHeader onPress={() => setExpanded(!expanded)} activeOpacity={0.7}>
				<Heading2Text>{title}</Heading2Text>
				<ArrowText color={theme.colors.primary}>{expanded ? "▼" : "◀"}</ArrowText>
			</AccordionHeader>
			{expanded && <AccordionContent>{children}</AccordionContent>}
		</AccordionContainer>
	)
}

export default function PrivacyScreen() {
  const theme = useTheme() as Theme;
  const { user, signOut } = useAuthStore();
  const { privacyMode, loadPrivacySettings, updatePrivacyMode } = usePrivacyStore();
  const [apiLogs, setApiLogs] = useState<ApiRequest[]>([]);
  const [showDebugMenu, setShowDebugMenu] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (user?.id) {
      loadPrivacySettings(user.id);
      loadApiLogs();
    }
  }, [user?.id]);

  const loadApiLogs = async () => {
    if (user?.id) {
      const logs = await getRecentApiRequests(user.id, 5);
      setApiLogs(logs);
    }
  };

  const handleModeChange = async (mode: PrivacyMode) => {
    if (user?.id) {
      await updatePrivacyMode(user.id, mode);
    }
  };

  const handleDeleteAllData = () => {
    Alert.alert(
      '⚠️ Delete All Data',
      'This will DELETE ALL your data from the app. This action cannot be undone.\n\nAre you absolutely sure?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Yes, Delete Everything',
          style: 'destructive',
          onPress: confirmDeleteAllData,
        },
      ]
    );
  };

  const confirmDeleteAllData = async () => {
    setIsDeleting(true);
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
              },
            },
          ]
        );
      } else {
        Alert.alert('Error', 'Failed to delete all data');
      }
    } catch (error) {
      console.error('Error deleting data:', error);
      Alert.alert('Error', 'Failed to delete data');
    } finally {
      setIsDeleting(false);
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatEndpoint = (endpoint: string) => {
    return endpoint.replace('https://dtl-api.d.p.ranjithrd.in', '').substring(0, 20);
  };

  const getPrivacyModeColor = (mode: string) => {
    switch (mode) {
      case 'green': return '#22c55e';
      case 'yellow': return '#eab308';
      case 'red': return '#ef4444';
      default: return theme.colors.text;
    }
  };

  return (
    <>
      <DebugMenu visible={showDebugMenu} onClose={() => setShowDebugMenu(false)} />
      <Header title="Privacy" />
      <ScreenLayout>
        <Column>
          <Heading1Text style={{ textAlign: "center" }}>Privacy Policy</Heading1Text>
          <BaseText style={{ textAlign: "center" }}>Your privacy and data security matter to us</BaseText>

          <LargeGap />

          {/* 1. Policy Accordion */}
          <Accordion title="Privacy Policy Details">
            <Heading2Text>Data Collection</Heading2Text>
            <MediumGap />
            <BaseText>
              We collect only the data necessary to provide you with the best 
              health tracking experience. This includes:
            </BaseText>
            <MediumGap />
            <BulletPoint>
              <Bullet>•</Bullet>
              <BulletText>Health metrics you manually enter or sync</BulletText>
            </BulletPoint>
            <BulletPoint>
              <Bullet>•</Bullet>
              <BulletText>Account information (name, email)</BulletText>
            </BulletPoint>
            <BulletPoint>
              <Bullet>•</Bullet>
              <BulletText>Device and usage information</BulletText>
            </BulletPoint>

            <LargeGap />

            <Heading2Text>Data Usage</Heading2Text>
            <MediumGap />
            <BaseText>Your health data is used exclusively to provide insights.</BaseText>

            <LargeGap />

            <Heading2Text>Data Security</Heading2Text>
            <MediumGap />
            <BaseText>We implement industry-standard security measures.</BaseText>

            <LargeGap />

            <Heading2Text>Your Rights</Heading2Text>
            <MediumGap />
            <BaseText>You have complete control over your data.</BaseText>
            <LargeGap />
            <UpdateDate style={{ fontSize: 10 }}>Last updated: December 20, 2025</UpdateDate>
          </Accordion>

          <LargeGap />

          {/* 2. Exclusive Toggle Buttons */}
          <PrivacyModeToggle
            activeMode={privacyMode}
            onModeChange={handleModeChange}
            showTitle={false}
          />

          <LargeGap />

          {/* 3. API Requests Log Accordion */}
          <Accordion title="API/Network Requests">
            <BaseText style={{ marginBottom: 12 }}>
              Last 5 API requests made by the app:
            </BaseText>
            
            {apiLogs.length === 0 ? (
              <BaseText style={{ textAlign: 'center', color: theme.colors.disabledText }}>
                No API requests yet
              </BaseText>
            ) : (
              <ApiLogTable>
                <ApiLogRow isHeader>
                  <ApiLogCell flex={2}>
                    <BoldText style={{ fontSize: 12 }}>Time</BoldText>
                  </ApiLogCell>
                  <ApiLogCell flex={2}>
                    <BoldText style={{ fontSize: 12 }}>Endpoint</BoldText>
                  </ApiLogCell>
                  <ApiLogCell flex={1}>
                    <BoldText style={{ fontSize: 12 }}>Mode</BoldText>
                  </ApiLogCell>
                </ApiLogRow>
                
                {apiLogs.map((log) => (
                  <ApiLogRow key={log.id}>
                    <ApiLogCell flex={2}>
                      <BaseText style={{ fontSize: 11 }}>
                        {formatTimestamp(log.created_at)}
                      </BaseText>
                    </ApiLogCell>
                    <ApiLogCell flex={2}>
                      <BaseText style={{ fontSize: 11 }} numberOfLines={1}>
                        {formatEndpoint(log.endpoint)}
                      </BaseText>
                    </ApiLogCell>
                    <ApiLogCell flex={1}>
                      <BaseText style={{ 
                        fontSize: 11, 
                        color: getPrivacyModeColor(log.privacy_mode),
                        fontFamily: theme.fonts.bold.fontFamily
                      }}>
                        {log.privacy_mode.toUpperCase()}
                      </BaseText>
                    </ApiLogCell>
                  </ApiLogRow>
                ))}
              </ApiLogTable>
            )}
          </Accordion>

          <LargeGap />

          {/* 4. Data Management Section */}
          <CardBase>
            <Heading2Text>Data Management</Heading2Text>
            <SmallGap />
            <BaseText>Manage your app data and settings</BaseText>
            <MediumGap />
            
            <SecondaryButton onPress={() => setShowDebugMenu(true)}>
              <SecondaryButtonText>🛠️ Debug Tools</SecondaryButtonText>
            </SecondaryButton>
            
            <MediumGap />
            
            <WarningText>
              Warning: This will permanently delete all your data including meals, biomarkers, and health profile.
            </WarningText>
            
            <DangerButton onPress={handleDeleteAllData} disabled={isDeleting}>
              <DangerButtonText>
                {isDeleting ? 'Deleting...' : '🗑️ Delete My Data'}
              </DangerButtonText>
            </DangerButton>
          </CardBase>

          <LargeGap />

          {/* 5. Contact Text */}
          <Column style={{ paddingHorizontal: 4, alignItems: "center" }}>
            <BaseText style={{ fontSize: 12 }}>Questions about your data?</BaseText>
            <BaseText style={{ color: theme.colors.primary, fontWeight: "bold", marginTop: 4, fontSize: 12 }}>
              privacy@incogneato.app
            </BaseText>
            
          </Column>
        </Column> 
      </ScreenLayout>
    </>
  );
}
