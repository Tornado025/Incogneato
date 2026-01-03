import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import styled from 'styled-components/native';
import Header from '../components/Header';
import { PrimaryButton, PrimaryButtonText, SecondaryButton, SecondaryButtonText } from '../components/styles/button';
import { StyledInput } from '../components/styles/input';
import { Column, MediumGap, ScreenLayout } from '../components/styles/layouts';
import { BaseText, Heading2Text } from '../components/styles/typography';
import { useAuthStore } from '../store/auth';
import { useMealStore } from '../store/meals';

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

export default function AddMealScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { selectedDate, addMeal } = useMealStore();
  const [name, setName] = useState('');
  const [mealTime, setMealTime] = useState<string>('Lunch');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fats, setFats] = useState('');
  const [notes, setNotes] = useState('');

  const mealTimes = ['Breakfast', 'Morning Snack', 'Lunch', 'Afternoon Snack', 'Dinner', 'Evening Snack'];

  const handleSave = async () => {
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

    if (!user?.id) {
      alert('No user found');
      return;
    }

    const dateStr = selectedDate.toISOString().split('T')[0];

    await addMeal({
      id: `meal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      user_id: user.id,
      meal_date: dateStr,
      name: name.trim(),
      meal_time: mealTime,
      calories: caloriesNum,
      protein: proteinNum || 0,
      carbs: carbsNum || 0,
      fats: fatsNum || 0,
      notes: notes.trim() || undefined,
      image_uri: undefined,
    });

    // Navigate back to home
    router.back();
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <>
      <Header title="Add Meal" showBack />
      <ScreenLayout>
        <Column>
          <Heading2Text>Meal Details</Heading2Text>
          <MediumGap />

          <InputRow>
            <InputLabel>Meal Name *</InputLabel>
            <StyledInput
              placeholder="e.g. Chicken Caesar Salad"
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
            <InputLabel>Calories *</InputLabel>
            <StyledInput
              placeholder="e.g. 450"
              value={calories}
              onChangeText={setCalories}
              keyboardType="numeric"
            />
          </InputRow>

          <InputRow>
            <InputLabel>Macronutrients (optional)</InputLabel>
            <NutritionRow>
              <Column style={{ flex: 1 }}>
                <InputLabel>Protein (g)</InputLabel>
                <NutritionInput
                  placeholder="0"
                  value={protein}
                  onChangeText={setProtein}
                  keyboardType="numeric"
                />
              </Column>
              <Column style={{ flex: 1 }}>
                <InputLabel>Carbs (g)</InputLabel>
                <NutritionInput
                  placeholder="0"
                  value={carbs}
                  onChangeText={setCarbs}
                  keyboardType="numeric"
                />
              </Column>
              <Column style={{ flex: 1 }}>
                <InputLabel>Fats (g)</InputLabel>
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
              placeholder="Additional notes..."
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
              style={{ height: 80 }}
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
      </ScreenLayout>
    </>
  );
}
