import React, { useState } from 'react';
import { Modal, TouchableOpacity } from 'react-native';
import styled, { useTheme } from 'styled-components/native';
import { CardBase } from './styles/card';
import { StyledInput } from './styles/input';
import { SmallGap } from './styles/layouts';
import { Theme } from './styles/theme';
import { BaseText, BoldText, Heading2Text } from './styles/typography';

const InfoRow = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom-width: 1px;
  border-bottom-color: ${({ theme }) => theme.colors.border};
`;

const InfoLabel = styled(BaseText)`
  flex: 1;
  color: ${({ theme }) => theme.colors.disabledTextThemeResponsive};
`;

const InfoValue = styled(BoldText)`
  flex: 1;
  text-align: right;
`;

const GoalInputContainer = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 8px;
`;

const GoalInput = styled(StyledInput)`
  width: 80px;
  padding: 8px 12px;
  text-align: center;
`;

const GoalUnit = styled(BaseText)`
  color: ${({ theme }) => theme.colors.disabledTextThemeResponsive};
  font-size: 14px;
  min-width: 40px;
`;

const DropdownButton = styled.TouchableOpacity`
  flex: 1;
  padding: 8px 12px;
  border-radius: 4px;
  background-color: ${({ theme }) => theme.colors.card};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

const ModalOverlay = styled.View`
  flex: 1;
  background-color: rgba(0, 0, 0, 0.5);
  justify-content: center;
  align-items: center;
`;

const ModalContent = styled.View`
  background-color: ${({ theme }) => theme.colors.card};
  border-radius: 12px;
  padding: 20px;
  width: 80%;
  max-width: 300px;
`;

const OptionButton = styled.TouchableOpacity`
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 8px;
  background-color: ${({ theme }) => theme.colors.background};
`;

const OptionText = styled(BaseText)`
  text-align: center;
`;

export interface HealthData {
  age: string;
  weight: string;
  height: string;
  sex: string;
  activityLevel: string;
  healthConditions: string;
}

interface HealthDetailsFormProps {
  healthData: HealthData;
  setHealthData: (data: HealthData) => void;
  isEditing: boolean;
  showTitle?: boolean;
  showDescription?: boolean;
}

export const HealthDetailsForm: React.FC<HealthDetailsFormProps> = ({
  healthData,
  setHealthData,
  isEditing,
  showTitle = true,
  showDescription = true,
}) => {
  const theme = useTheme() as Theme;
  const [showSexModal, setShowSexModal] = useState(false);
  const [showActivityModal, setShowActivityModal] = useState(false);

  const sexOptions = ['Male', 'Female', 'Other'];
  const activityOptions = ['Sedentary', 'Lightly Active', 'Moderately Active', 'Very Active', 'Extremely Active'];

  const calculateBMI = () => {
    const weightKg = parseFloat(healthData.weight);
    const heightCm = parseFloat(healthData.height);
    if (weightKg && heightCm) {
      const heightM = heightCm / 100;
      return (weightKg / (heightM * heightM)).toFixed(1);
    }
    return '0.0';
  };

  return (
    <CardBase>
      {showTitle && <Heading2Text>Health Details</Heading2Text>}
      {showDescription && <BaseText>Your personal health information</BaseText>}
      
      <SmallGap />
      
      <InfoRow>
        <InfoLabel>Age</InfoLabel>
        {isEditing ? (
          <GoalInputContainer>
            <GoalInput
              value={healthData.age}
              onChangeText={(text) => setHealthData({ ...healthData, age: text })}
              keyboardType="numeric"
            />
            <GoalUnit>years</GoalUnit>
          </GoalInputContainer>
        ) : (
          <InfoValue>{healthData.age} years</InfoValue>
        )}
      </InfoRow>
      
      <InfoRow>
        <InfoLabel>Sex</InfoLabel>
        {isEditing ? (
          <>
            <DropdownButton onPress={() => setShowSexModal(true)}>
              <BaseText>{healthData.sex}</BaseText>
            </DropdownButton>
            <Modal
              visible={showSexModal}
              transparent={true}
              animationType="fade"
              onRequestClose={() => setShowSexModal(false)}
            >
              <TouchableOpacity 
                style={{ flex: 1 }} 
                activeOpacity={1} 
                onPress={() => setShowSexModal(false)}
              >
                <ModalOverlay>
                  <ModalContent>
                    {sexOptions.map((option) => (
                      <OptionButton
                        key={option}
                        onPress={() => {
                          setHealthData({ ...healthData, sex: option });
                          setShowSexModal(false);
                        }}
                      >
                        <OptionText>{option}</OptionText>
                      </OptionButton>
                    ))}
                  </ModalContent>
                </ModalOverlay>
              </TouchableOpacity>
            </Modal>
          </>
        ) : (
          <InfoValue>{healthData.sex}</InfoValue>
        )}
      </InfoRow>
      
      <InfoRow>
        <InfoLabel>Weight</InfoLabel>
        {isEditing ? (
          <GoalInputContainer>
            <GoalInput
              value={healthData.weight}
              onChangeText={(text) => setHealthData({ ...healthData, weight: text })}
              keyboardType="numeric"
            />
            <GoalUnit>kg</GoalUnit>
          </GoalInputContainer>
        ) : (
          <InfoValue>{healthData.weight} kg</InfoValue>
        )}
      </InfoRow>
      
      <InfoRow>
        <InfoLabel>Height</InfoLabel>
        {isEditing ? (
          <GoalInputContainer>
            <GoalInput
              value={healthData.height}
              onChangeText={(text) => setHealthData({ ...healthData, height: text })}
              keyboardType="numeric"
            />
            <GoalUnit>cm</GoalUnit>
          </GoalInputContainer>
        ) : (
          <InfoValue>{healthData.height} cm</InfoValue>
        )}
      </InfoRow>
      
      <InfoRow>
        <InfoLabel>BMI</InfoLabel>
        <InfoValue>{calculateBMI()}</InfoValue>
      </InfoRow>
      
      <InfoRow>
        <InfoLabel>Activity Level</InfoLabel>
        {isEditing ? (
          <>
            <DropdownButton onPress={() => setShowActivityModal(true)}>
              <BaseText>{healthData.activityLevel}</BaseText>
            </DropdownButton>
            <Modal
              visible={showActivityModal}
              transparent={true}
              animationType="fade"
              onRequestClose={() => setShowActivityModal(false)}
            >
              <TouchableOpacity 
                style={{ flex: 1 }} 
                activeOpacity={1} 
                onPress={() => setShowActivityModal(false)}
              >
                <ModalOverlay>
                  <ModalContent>
                    {activityOptions.map((option) => (
                      <OptionButton
                        key={option}
                        onPress={() => {
                          setHealthData({ ...healthData, activityLevel: option });
                          setShowActivityModal(false);
                        }}
                      >
                        <OptionText>{option}</OptionText>
                      </OptionButton>
                    ))}
                  </ModalContent>
                </ModalOverlay>
              </TouchableOpacity>
            </Modal>
          </>
        ) : (
          <InfoValue>{healthData.activityLevel}</InfoValue>
        )}
      </InfoRow>
      
      <InfoRow style={{ borderBottomWidth: 0, alignItems: 'flex-start' }}>
        <InfoLabel>Health Conditions</InfoLabel>
        {isEditing ? (
          <GoalInput
            value={healthData.healthConditions}
            onChangeText={(text) => setHealthData({ ...healthData, healthConditions: text })}
            multiline={true}
            numberOfLines={4}
            style={{ height: 80, textAlignVertical: 'top', paddingTop: 8 }}
          />
        ) : (
          <InfoValue>{healthData.healthConditions}</InfoValue>
        )}
      </InfoRow>
    </CardBase>
  );
};
