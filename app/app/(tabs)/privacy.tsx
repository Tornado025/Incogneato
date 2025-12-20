import React, { useState } from 'react';
import styled, { useTheme } from 'styled-components/native';
import Header from '../../components/Header';
import PrivacyModeToggle, { PrivacyMode } from '../../components/PrivacyModeToggle';
import { CardBase } from '../../components/styles/card';
import { Column, LargeGap, MediumGap, Row, ScreenLayout } from '../../components/styles/layouts';
import { Theme } from '../../components/styles/theme';
import { BaseText, Heading1Text, Heading2Text } from '../../components/styles/typography';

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
  const [activeToggle, setActiveToggle] = useState<PrivacyMode>("analytics");
  return (
    <>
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
            activeMode={activeToggle}
            onModeChange={setActiveToggle}
            showTitle={false}
          />

          <LargeGap />

          {/* 3. Third Accordion */}
          <Accordion title="API/Network Requests: ">
            <BaseText>Any requests passed to and from server will be visible here :))</BaseText>
          </Accordion>

          <LargeGap />

          {/* 4. Contact Text */}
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
