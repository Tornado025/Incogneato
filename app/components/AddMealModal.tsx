import React, { useState } from 'react';
import styled from 'styled-components/native';
import { PrimaryButton, PrimaryButtonText, SecondaryButton, SecondaryButtonText } from './styles/button';
import { StyledInput } from './styles/input';
import { Column, MediumGap } from './styles/layouts';
import { ModalWithContent } from './styles/modal';
import { BaseText, Heading2Text } from './styles/typography';

interface AddMealModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (mealData: MealFormData) => void;
}

export interface MealFormData {
  name: string;
  meal_time: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  notes?: string;
}

const InputRow = styled.View`
  margin-bottom: 16px;
`;

const InputLabel = styled(BaseText)`
  font-size: 14px;
  margin-bottom: 6px;
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.medium.fontFamily};
`;

const NutritionRow = styled.View`
  flex-direction: row;
  gap: 12px;
`;

const NutritionInput = styled(StyledInput)`
  flex: 1;
`;

const TimeButtonsRow = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8px;
`;

const TimeButton = styled.TouchableOpacity<{ selected: boolean }>`
  padding: 10px 16px;
  border-radius: 8px;
  border: 2px solid ${({ theme, selected }) => selected ? theme.colors.primary : theme.colors.border};
  background-color: ${({ theme, selected }) => selected ? theme.colors.primary : theme.colors.card};
  flex: 1;
  min-width: 30%;
  align-items: center;
`;

const TimeButtonText = styled(BaseText)<{ selected: boolean }>`
  color: ${({ theme, selected }) => selected ? theme.colors.onPrimary : theme.colors.text};
  font-family: ${({ theme, selected }) => selected ? theme.fonts.bold.fontFamily : theme.fonts.regular.fontFamily};
  font-size: 13px;
`;

const ButtonRow = styled.View`
  flex-direction: row;
  gap: 12px;
  margin-top: 8px;
`;

export default function AddMealModal({ visible, onClose, onSave }: AddMealModalProps) {
  const [name, setName] = useState('');
  const [mealTime, setMealTime] = useState<string>('Lunch');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fats, setFats] = useState('');
  const [notes, setNotes] = useState('');

  const mealTimes = ['Breakfast', 'Morning Snack', 'Lunch', 'Afternoon Snack', 'Dinner', 'Evening Snack'];

  const handleSave = () => {
    // Validation
    if (!name.trim()) {
      alert('Please enter a meal name');
      return;
    }

    const caloriesNum = parseFloat(calories);
    const proteinNum = parseFloat(protein);
    const carbsNum = parseFloat(carbs);
    const fatsNum = parseFloat(fats);

    if (isNaN(caloriesNum) || caloriesNum < 0) {
      alert('Please enter valid calories');
      return;
    }

    const mealData: MealFormData = {
      name: name.trim(),
      meal_time: mealTime,
      calories: caloriesNum,
      protein: proteinNum || 0,
      carbs: carbsNum || 0,
      fats: fatsNum || 0,
      notes: notes.trim() || undefined,
    };

    onSave(mealData);
    
    // Reset form
    setName('');
    setMealTime('Lunch');
    setCalories('');
    setProtein('');
    setCarbs('');
    setFats('');
    setNotes('');
  };

  const handleCancel = () => {
    // Reset form
    setName('');
    setMealTime('Lunch');
    setCalories('');
    setProtein('');
    setCarbs('');
    setFats('');
    setNotes('');
    onClose();
  };

  return (
    <ModalWithContent visible={visible} onClose={handleCancel}>
      <Column style={{ padding: 20 }}>
        <Heading2Text style={{ marginBottom: 20 }}>Add Meal</Heading2Text>

        <InputRow>
          <InputLabel>Meal Name *</InputLabel>
          <StyledInput
            placeholder="e.g., Chicken Salad"
            value={name}
            onChangeText={setName}
          />
        </InputRow>

        <InputRow>
          <InputLabel>Meal Time *</InputLabel>
          <TimeButtonsRow>
            {mealTimes.map((time) => (
              <TimeButton
                key={time}
                selected={mealTime === time}
                onPress={() => setMealTime(time)}
              >
                <TimeButtonText selected={mealTime === time}>{time}</TimeButtonText>
              </TimeButton>
            ))}
          </TimeButtonsRow>
        </InputRow>

        <InputRow>
          <InputLabel>Calories (kcal) *</InputLabel>
          <StyledInput
            placeholder="e.g., 500"
            value={calories}
            onChangeText={setCalories}
            keyboardType="numeric"
          />
        </InputRow>

        <InputRow>
          <InputLabel>Macronutrients (optional)</InputLabel>
          <NutritionRow>
            <Column style={{ flex: 1 }}>
              <BaseText style={{ fontSize: 12, marginBottom: 4 }}>Protein (g)</BaseText>
              <NutritionInput
                placeholder="0"
                value={protein}
                onChangeText={setProtein}
                keyboardType="numeric"
              />
            </Column>
            <Column style={{ flex: 1 }}>
              <BaseText style={{ fontSize: 12, marginBottom: 4 }}>Carbs (g)</BaseText>
              <NutritionInput
                placeholder="0"
                value={carbs}
                onChangeText={setCarbs}
                keyboardType="numeric"
              />
            </Column>
            <Column style={{ flex: 1 }}>
              <BaseText style={{ fontSize: 12, marginBottom: 4 }}>Fats (g)</BaseText>
              <NutritionInput
                placeholder="0"
                value={fats}
                onChangeText={setFats}
                keyboardType="numeric"
              />
            </Column>
          </NutritionRow>
        </InputRow>

        <InputRow>
          <InputLabel>Notes (optional)</InputLabel>
          <StyledInput
            placeholder="Any additional details..."
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
            style={{ height: 80, textAlignVertical: 'top' }}
          />
        </InputRow>

        <MediumGap />

        <ButtonRow>
          <SecondaryButton onPress={handleCancel} style={{ flex: 1 }}>
            <SecondaryButtonText>Cancel</SecondaryButtonText>
          </SecondaryButton>
          <PrimaryButton onPress={handleSave} style={{ flex: 1 }}>
            <PrimaryButtonText>Save Meal</PrimaryButtonText>
          </PrimaryButton>
        </ButtonRow>
      </Column>
    </ModalWithContent>
  );
}
