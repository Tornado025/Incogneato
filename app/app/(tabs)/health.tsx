import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import Slider from '@react-native-community/slider';
import React, { useState } from 'react';
import styled, { useTheme } from 'styled-components/native';
import Header from '../../components/Header';
import { HealthData, HealthDetailsForm } from '../../components/HealthDetailsForm';
import { PrimaryButton, PrimaryButtonText, SecondaryButton, SecondaryButtonText } from '../../components/styles/button';
import { CardBase, CardRow } from '../../components/styles/card';
import { StyledInput } from '../../components/styles/input';
import { Column, LargeGap, MediumGap, ScreenLayout, SmallGap } from '../../components/styles/layouts';
import { ModalWithContent } from '../../components/styles/modal';
import { Theme } from '../../components/styles/theme';
import { BaseText, BoldText, Heading1Text, Heading2Text, Heading3Text } from '../../components/styles/typography';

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

const GoalCard = styled(CardBase)`
  border-left-width: 4px;
  border-left-color: ${({ theme }) => theme.colors.primary};
`;

const GoalRow = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
`;

const GoalLabel = styled(Heading3Text)`
  flex: 1;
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

const TemplateChipsContainer = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
`;

const TemplateChip = styled.TouchableOpacity<{ selected: boolean }>`
  padding: 10px 16px;
  border-radius: 8px;
  border: 2px solid ${({ theme, selected }) => selected ? theme.colors.primary : theme.colors.border};
  background-color: ${({ theme, selected }) => selected ? theme.colors.primary : theme.colors.card};
  flex: 1;
  min-width: 30%;
  align-items: center;
`;

const TemplateChipText = styled(BaseText)<{ selected: boolean }>`
  color: ${({ theme, selected }) => selected ? theme.colors.onPrimary : theme.colors.text};
  font-family: ${({ theme, selected }) => selected ? theme.fonts.bold.fontFamily : theme.fonts.regular.fontFamily};
  font-size: 13px;
`;

const GoalTemplateLabel = styled(BaseText)`
  font-size: 11px;
  color: ${({ theme }) => theme.colors.primary};
  font-family: ${({ theme }) => theme.fonts.bold.fontFamily};
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-left: 8px;
`;

const SliderContainer = styled.View`
  margin-top: 8px;
`;

const SliderValueRow = styled.View`
  flex-direction: row;
  justify-content: space-between;
  margin-bottom: 4px;
`;

const RangeLimitText = styled(BaseText)`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.disabledTextThemeResponsive};
`;

const BiomarkerGrid = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
`;

const BiomarkerGridButton = styled.TouchableOpacity`
  flex: 1;
  min-width: 45%;
  padding: 12px;
  border-radius: 8px;
  background-color: ${({ theme }) => theme.colors.background};
  border: 1px solid ${({ theme }) => theme.colors.primary};
  align-items: center;
`;

const BiomarkerGridText = styled(BaseText)`
  color: ${({ theme }) => theme.colors.primary};
  font-family: ${({ theme }) => theme.fonts.bold.fontFamily};
  font-size: 13px;
`;

const DateButton = styled.TouchableOpacity`
  padding: 12px;
  border-radius: 8px;
  background-color: ${({ theme }) => theme.colors.card};
  border: 1px solid ${({ theme }) => theme.colors.primary};
  align-items: center;
  margin-bottom: 12px;
`;

const AddedBiomarkerCard = styled(CardBase)`
  margin-top: 12px;
`;

const LogEntryRow = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
`;

const LogEntryInfoSection = styled.View`
  flex: 1;
  gap: 8px;
`;

const ValueBox = styled.View`
  padding: 12px 16px;
  border-radius: 8px;
  background-color: ${({ theme }) => theme.colors.background};
  align-items: center;
  gap: 6px;
`;

const InfoText = styled(BaseText)`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.disabledTextThemeResponsive};
  line-height: 18px;
`;

const ReferenceRangeRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 4px;
`;

const TrashIconButton = styled.TouchableOpacity`
  padding: 6px;
  border-radius: 4px;
`;

const StatusBadge = styled.View<{ status: string }>`
  padding: 6px 12px;
  border-radius: 8px;
  background-color: ${({ theme, status }) => 
    status === 'normal' ? theme.colors.success : 
    theme.colors.notification};
  align-self: flex-start;
`;

const StatusText = styled.Text`
  color: ${({ theme }) => theme.colors.onPrimary};
  font-size: 11px;
  font-family: ${({ theme }) => theme.fonts.bold.fontFamily};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

// Component 1: Health Details (About)
const HealthDetails = () => {
  const theme = useTheme() as Theme;
  const [isEditing, setIsEditing] = useState(false);
  
  const [healthData, setHealthData] = useState<HealthData>({
    age: '28',
    weight: '72',
    height: '175',
    sex: 'Male',
    activityLevel: 'Moderately Active',
    healthConditions: 'None',
  });
  
  return (
    <Column>
      <HealthDetailsForm
        healthData={healthData}
        setHealthData={setHealthData}
        isEditing={isEditing}
        showTitle={true}
        showDescription={true}
      />
      
      <SmallGap />
      
      <SecondaryButton onPress={() => setIsEditing(!isEditing)}>
        <SecondaryButtonText>{isEditing ? 'Save Changes' : 'Edit Details'}</SecondaryButtonText>
      </SecondaryButton>
    </Column>
  );
};

// Component 2: Daily Goals
const DailyGoals = () => {
  const theme = useTheme() as Theme;
  const [isEditing, setIsEditing] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>('general');
  
  const goalTemplates = {
    'general': {
      name: 'General Health',
      values: [
        { name: 'Calories', value: 2200, min: 1000, max: 4000, unit: 'kcal' },
        { name: 'Protein', value: 80, min: 50, max: 300, unit: 'g' },
        { name: 'Fats', value: 70, min: 20, max: 200, unit: 'g' },
        { name: 'Carbohydrates', value: 275, min: 50, max: 500, unit: 'g' },
      ]
    },
    'weightloss': {
      name: 'Weight Loss',
      values: [
        { name: 'Calories', value: 1800, min: 1000, max: 4000, unit: 'kcal' },
        { name: 'Protein', value: 120, min: 50, max: 300, unit: 'g' },
        { name: 'Fats', value: 50, min: 20, max: 200, unit: 'g' },
        { name: 'Carbohydrates', value: 180, min: 50, max: 500, unit: 'g' },
      ]
    },
    'musclegain': {
      name: 'Muscle Gain',
      values: [
        { name: 'Calories', value: 2800, min: 1000, max: 4000, unit: 'kcal' },
        { name: 'Protein', value: 160, min: 50, max: 300, unit: 'g' },
        { name: 'Fats', value: 85, min: 20, max: 200, unit: 'g' },
        { name: 'Carbohydrates', value: 340, min: 50, max: 500, unit: 'g' },
      ]
    }
  };
  
  const [goals, setGoals] = useState([
    { name: 'Calories', value: 2200, min: 1000, max: 4000, unit: 'kcal' },
    { name: 'Protein', value: 80, min: 50, max: 300, unit: 'g' },
    { name: 'Fats', value: 70, min: 20, max: 200, unit: 'g' },
    { name: 'Carbohydrates', value: 275, min: 50, max: 500, unit: 'g' },
  ]);
  
  const applyTemplate = (templateKey: string) => {
    setSelectedTemplate(templateKey);
    setGoals(goalTemplates[templateKey as keyof typeof goalTemplates].values);
  };
  
  const updateGoalValue = (index: number, newValue: number) => {
    const newGoals = [...goals];
    newGoals[index].value = Math.round(newValue);
    setGoals(newGoals);
  };
  
  const updateGoalLimits = (index: number, min: string, max: string) => {
    const newGoals = [...goals];
    const minVal = parseInt(min) || newGoals[index].min;
    const maxVal = parseInt(max) || newGoals[index].max;
    newGoals[index].min = minVal;
    newGoals[index].max = maxVal;
    if (newGoals[index].value < minVal) newGoals[index].value = minVal;
    if (newGoals[index].value > maxVal) newGoals[index].value = maxVal;
    setGoals(newGoals);
  };
  
  const updateGoalDirectValue = (index: number, value: string) => {
    const newGoals = [...goals];
    const numValue = parseInt(value) || 0;
    const clampedValue = Math.max(newGoals[index].min, Math.min(numValue, newGoals[index].max));
    newGoals[index].value = clampedValue;
    setGoals(newGoals);
  };
  
  return (
    <CardBase>
      <CardRow style={{ justifyContent: 'space-between', marginBottom: 12 }}>
        <Column style={{ flex: 1 }}>
          <CardRow style={{ alignItems: 'center', flexWrap: 'wrap' }}>
            <Heading2Text>Daily Goals</Heading2Text>
            {selectedTemplate && !isEditing && (
              <GoalTemplateLabel>
                {goalTemplates[selectedTemplate as keyof typeof goalTemplates].name}
              </GoalTemplateLabel>
            )}
          </CardRow>
          <BaseText>Your daily nutritional targets</BaseText>
        </Column>
      </CardRow>
      
      <SmallGap />
      
      {isEditing && (
        <>
          <BaseText style={{ marginBottom: 8, color: theme.colors.disabledTextThemeResponsive }}>
            Select template:
          </BaseText>
          <TemplateChipsContainer>
            <TemplateChip 
              selected={selectedTemplate === 'general'} 
              onPress={() => applyTemplate('general')}
            >
              <TemplateChipText selected={selectedTemplate === 'general'}>
                🏃 General Health
              </TemplateChipText>
            </TemplateChip>
            <TemplateChip 
              selected={selectedTemplate === 'weightloss'} 
              onPress={() => applyTemplate('weightloss')}
            >
              <TemplateChipText selected={selectedTemplate === 'weightloss'}>
                📉 Weight Loss
              </TemplateChipText>
            </TemplateChip>
            <TemplateChip 
              selected={selectedTemplate === 'musclegain'} 
              onPress={() => applyTemplate('musclegain')}
            >
              <TemplateChipText selected={selectedTemplate === 'musclegain'}>
                💪 Muscle Gain
              </TemplateChipText>
            </TemplateChip>
          </TemplateChipsContainer>
          <SmallGap />
        </>
      )}
      
      {goals.map((goal, index) => (
        <GoalCard key={index}>
          <GoalRow>
            <GoalLabel>{goal.name}</GoalLabel>
            {isEditing ? (
              <GoalInputContainer>
                <GoalInput
                  value={goal.value.toString()}
                  onChangeText={(text) => updateGoalDirectValue(index, text)}
                  keyboardType="numeric"
                  style={{ width: 80 }}
                />
                <GoalUnit>{goal.unit}</GoalUnit>
              </GoalInputContainer>
            ) : (
              <Heading2Text style={{ color: theme.colors.primary }}>
                {goal.value} <GoalUnit>{goal.unit}</GoalUnit>
              </Heading2Text>
            )}
          </GoalRow>
          
          {isEditing && (
            <SliderContainer>
              <Slider
                style={{ width: '100%', height: 40 }}
                minimumValue={goal.min}
                maximumValue={goal.max}
                value={goal.value}
                onValueChange={(value) => updateGoalValue(index, value)}
                minimumTrackTintColor={theme.colors.primary}
                maximumTrackTintColor={theme.colors.disabled}
                thumbTintColor={theme.colors.primary}
              />
              <SliderValueRow>
                <GoalInput
                  value={goal.min.toString()}
                  onChangeText={(text) => updateGoalLimits(index, text, goal.max.toString())}
                  keyboardType="numeric"
                  style={{ width: 60 }}
                />
                <GoalInput
                  value={goal.max.toString()}
                  onChangeText={(text) => updateGoalLimits(index, goal.min.toString(), text)}
                  keyboardType="numeric"
                  style={{ width: 60 }}
                />
              </SliderValueRow>
            </SliderContainer>
          )}
        </GoalCard>
      ))}
      
      <SmallGap />
      
      <SecondaryButton onPress={() => setIsEditing(!isEditing)}>
        <SecondaryButtonText>{isEditing ? 'Save Changes' : 'Edit Goals'}</SecondaryButtonText>
      </SecondaryButton>
    </CardBase>
  );
};

// Component 3: Biomarkers
const Biomarkers = () => {
  const theme = useTheme() as Theme;
  const [showModal, setShowModal] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [inputValue, setInputValue] = useState('');
  const [editingBiomarker, setEditingBiomarker] = useState<{
    id: string;
    name: string;
    value: number;
    min: number;
    max: number;
    unit: string;
    range: string;
  } | null>(null);
  const [addedBiomarkers, setAddedBiomarkers] = useState<{
    logId: string;
    id: string;
    name: string;
    value: number;
    min: number;
    max: number;
    unit: string;
    range: string;
    date: Date;
  }[]>([]);
  
  const availableBiomarkers = [
    { id: 'blood-sugar', name: 'Blood Sugar', unit: 'mg/dL', range: '70-100', min: 50, max: 200, defaultValue: 95 },
    { id: 'cholesterol', name: 'Total Cholesterol', unit: 'mg/dL', range: '<200', min: 100, max: 300, defaultValue: 185 },
    { id: 'hdl', name: 'HDL (Good)', unit: 'mg/dL', range: '>40', min: 20, max: 100, defaultValue: 55 },
    { id: 'ldl', name: 'LDL (Bad)', unit: 'mg/dL', range: '<100', min: 50, max: 200, defaultValue: 110 },
    { id: 'triglycerides', name: 'Triglycerides', unit: 'mg/dL', range: '<150', min: 50, max: 300, defaultValue: 120 },
    { id: 'heart-rate', name: 'Heart Rate', unit: 'bpm', range: '60-100', min: 40, max: 150, defaultValue: 72 },
  ];
  
  const openAddModal = (biomarker: typeof availableBiomarkers[0]) => {
    setEditingBiomarker({
      id: biomarker.id,
      name: biomarker.name,
      value: biomarker.defaultValue,
      min: biomarker.min,
      max: biomarker.max,
      unit: biomarker.unit,
      range: biomarker.range,
    });
    setInputValue(biomarker.defaultValue.toString());
    setSelectedDate(new Date());
    setShowModal(true);
  };
  
  const saveBiomarker = () => {
    if (!editingBiomarker) return;
    
    // Always add as new log entry with unique ID
    const newEntry = {
      ...editingBiomarker,
      logId: `${editingBiomarker.id}-${selectedDate.getTime()}`,
      date: selectedDate,
    };
    setAddedBiomarkers([...addedBiomarkers, newEntry]);
    
    setShowModal(false);
    setEditingBiomarker(null);
  };
  
  const updateBiomarkerDirectValue = (value: string) => {
    if (!editingBiomarker) return;
    setInputValue(value);
    const numValue = parseInt(value);
    if (!isNaN(numValue)) {
      const clampedValue = Math.max(editingBiomarker.min, Math.min(numValue, editingBiomarker.max));
      setEditingBiomarker({ ...editingBiomarker, value: clampedValue });
    }
  };
  
  const removeBiomarker = (logId: string) => {
    setAddedBiomarkers(addedBiomarkers.filter(b => b.logId !== logId));
  };
  
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };
  
  const getBiomarkerStatus = (value: number, range: string, min: number, max: number) => {
    // Parse range to determine if value is normal, high, or low
    if (range.includes('-')) {
      // Range like "70-100"
      const [rangeMin, rangeMax] = range.split('-').map(s => parseInt(s.trim()));
      if (value < rangeMin) return 'low';
      if (value > rangeMax) return 'high';
      return 'normal';
    } else if (range.startsWith('<')) {
      // Range like "<200"
      const threshold = parseInt(range.substring(1).trim());
      return value < threshold ? 'normal' : 'high';
    } else if (range.startsWith('>')) {
      // Range like ">40"
      const threshold = parseInt(range.substring(1).trim());
      return value > threshold ? 'normal' : 'low';
    }
    return 'normal';
  };
  
  const onDateChange = (event: any, selected?: Date) => {
    setShowDatePicker(false);
    if (selected) {
      setSelectedDate(selected);
    }
  };
  
  return (
    <>
      <CardBase>
        <CardRow style={{ justifyContent: 'space-between', marginBottom: 12 }}>
          <Column>
            <Heading2Text>Biomarkers</Heading2Text>
            <BaseText>Track your vital health metrics</BaseText>
          </Column>
        </CardRow>
        
        <SmallGap />
        
        <BaseText style={{ marginBottom: 8, color: theme.colors.disabledTextThemeResponsive }}>
          Add a biomarker log:
        </BaseText>
        <BiomarkerGrid>
          {availableBiomarkers.map((biomarker) => (
            <BiomarkerGridButton key={biomarker.id} onPress={() => openAddModal(biomarker)}>
              <BiomarkerGridText>+ {biomarker.name}</BiomarkerGridText>
            </BiomarkerGridButton>
          ))}
        </BiomarkerGrid>
        <SmallGap />
        
        {addedBiomarkers.length === 0 && (
          <BaseText style={{ textAlign: 'center', color: theme.colors.disabledTextThemeResponsive }}>
            No biomarker logs yet. Add one above.
          </BaseText>
        )}
        
        {Object.entries(
          addedBiomarkers.reduce((acc, marker) => {
            if (!acc[marker.name]) acc[marker.name] = [];
            acc[marker.name].push(marker);
            return acc;
          }, {} as Record<string, typeof addedBiomarkers>)
        ).map(([biomarkerName, markers]) => (
          <Column key={biomarkerName}>
            {markers.length > 0 && (
              <>
                <Heading3Text style={{ marginTop: 12, marginBottom: 8 }}>{biomarkerName}</Heading3Text>
                {markers.sort((a, b) => b.date.getTime() - a.date.getTime()).map((marker) => {
                  const status = getBiomarkerStatus(marker.value, marker.range, marker.min, marker.max);
                  return (
                    <AddedBiomarkerCard key={marker.logId}>
                      {/* Header Row: Date and Remove Button */}
                      <LogEntryRow>
                        <InfoText>
                          📅 {formatDate(marker.date)}
                        </InfoText>
                        <TrashIconButton onPress={() => removeBiomarker(marker.logId)}>
                          <MaterialIcons name="delete-outline" size={18} color={theme.colors.disabledTextThemeResponsive} />
                        </TrashIconButton>
                      </LogEntryRow>
                      
                      {/* Value and Status Row */}
                      <LogEntryRow style={{ alignItems: 'center' }}>
                        <ReferenceRangeRow style={{ flex: 1 }}>
                          <Heading2Text style={{ color: theme.colors.primary, fontSize: 24 }}>
                            {marker.value}
                          </Heading2Text>
                          <BaseText style={{ fontSize: 13, color: theme.colors.disabledTextThemeResponsive, marginLeft: 4 }}>
                            {marker.unit}
                          </BaseText>
                        </ReferenceRangeRow>
                        
                        <ReferenceRangeRow style={{ gap: 8 }}>
                          <BoldText style={{ fontSize: 13, color: theme.colors.text }}>
                            {marker.range} {marker.unit}
                          </BoldText>
                          <StatusBadge status={status}>
                            <StatusText>{status}</StatusText>
                          </StatusBadge>
                        </ReferenceRangeRow>
                      </LogEntryRow>
                    </AddedBiomarkerCard>
                  );
                })}
              </>
            )}
          </Column>
        ))}
      </CardBase>
      
      <ModalWithContent visible={showModal} onClose={() => setShowModal(false)}>
        {editingBiomarker && (
          <Column>
            <Heading2Text>{editingBiomarker.name}</Heading2Text>
            <BaseText style={{ color: theme.colors.disabledTextThemeResponsive }}>
              Normal range: {editingBiomarker.range} {editingBiomarker.unit}
            </BaseText>
            
            <SmallGap />
            
            <BaseText style={{ marginBottom: 4, color: theme.colors.disabledTextThemeResponsive }}>
              Date:
            </BaseText>
            <DateButton onPress={() => setShowDatePicker(true)}>
              <BaseText style={{ color: theme.colors.primary, fontFamily: theme.fonts.bold.fontFamily }}>
                {formatDate(selectedDate)}
              </BaseText>
            </DateButton>
            
            {showDatePicker && (
              <DateTimePicker
                value={selectedDate}
                mode="date"
                display="default"
                onChange={onDateChange}
              />
            )}
            
            <BaseText style={{ marginBottom: 4, color: theme.colors.disabledTextThemeResponsive }}>
              Value:
            </BaseText>
            <GoalRow style={{ justifyContent: 'center' }}>
              <GoalInputContainer>
                <GoalInput
                  value={inputValue}
                  onChangeText={(text) => updateBiomarkerDirectValue(text)}
                  keyboardType="numeric"
                  style={{ width: 100 }}
                />
                <GoalUnit>{editingBiomarker.unit}</GoalUnit>
              </GoalInputContainer>
            </GoalRow>
            
            <SliderContainer>
              <Slider
                style={{ width: '100%', height: 40 }}
                minimumValue={editingBiomarker.min}
                maximumValue={editingBiomarker.max}
                value={editingBiomarker.value}
                onValueChange={(value) => {
                  const rounded = Math.round(value);
                  setEditingBiomarker({ ...editingBiomarker, value: rounded });
                  setInputValue(rounded.toString());
                }}
                minimumTrackTintColor={theme.colors.primary}
                maximumTrackTintColor={theme.colors.disabled}
                thumbTintColor={theme.colors.primary}
              />
              <SliderValueRow>
                <RangeLimitText>{editingBiomarker.min} {editingBiomarker.unit}</RangeLimitText>
                <RangeLimitText>{editingBiomarker.max} {editingBiomarker.unit}</RangeLimitText>
              </SliderValueRow>
            </SliderContainer>
            
            <SmallGap />
            
            <PrimaryButton onPress={saveBiomarker}>
              <PrimaryButtonText>Add Log Entry</PrimaryButtonText>
            </PrimaryButton>
          </Column>
        )}
      </ModalWithContent>
    </>
  );
};

export default function HealthScreen() {
  const theme = useTheme() as Theme;
  
  return (
    <>
      <Header title="Health" />
      <ScreenLayout>
        <Column>
          <Heading1Text>Health Dashboard</Heading1Text>
          <BaseText>Monitor and manage your health metrics</BaseText>
          
          <LargeGap />
          
          <HealthDetails />
          
          <MediumGap />
          
          <DailyGoals />
          
          <MediumGap />
          
          <Biomarkers />
          
          <LargeGap />
        </Column>
      </ScreenLayout>
    </>
  );
}
