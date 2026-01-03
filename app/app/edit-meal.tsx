import React, { useState, useEffect } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Alert } from 'react-native';
import styled from 'styled-components/native';
import Header from '../components/Header';
import { PrimaryButton, PrimaryButtonText, SecondaryButton, SecondaryButtonText } from '../components/styles/button';
import { StyledInput } from '../components/styles/input';
import { Column, MediumGap, ScreenLayout } from '../components/styles/layouts';
import { BaseText, Heading2Text } from '../components/styles/typography';
import { useAuthStore } from '../store/auth';
import { useMealStore } from '../store/meals';
import { getMealById } from '../db/meals';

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

const DeleteButton = styled(SecondaryButton)`
  background-color: ${({ theme }) => theme.colors.error || '#f44336'};
`;

const DeleteButtonText = styled(SecondaryButtonText)`
  color: white;
`;

export default function EditMealScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthStore();
  const { updateMeal, deleteMeal, selectedDate } = useMealStore();
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [mealTime, setMealTime] = useState<string>('Lunch');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fats, setFats] = useState('');
  const [notes, setNotes] = useState('');

  const mealTimes = ['Breakfast', 'Morning Snack', 'Lunch', 'Afternoon Snack', 'Dinner', 'Evening Snack'];

  useEffect(() => {
    async function loadMeal() {
      if (!id) {
        Alert.alert('Error', 'No meal ID provided');
        router.back();
        return;
      }

      try {
        const meal = await getMealById(id);
        if (!meal) {
          Alert.alert('Error', 'Meal not found');
          router.back();
          return;
        }

        setName(meal.name);
        setMealTime(meal.meal_time);
        setCalories(meal.calories.toString());
        setProtein(meal.protein.toString());
        setCarbs(meal.carbs.toString());
        setFats(meal.fats?.toString() || '0');
        setNotes(meal.notes || '');
        setLoading(false);
      } catch (error) {
        console.error('Error loading meal:', error);
        Alert.alert('Error', 'Failed to load meal');
        router.back();
      }
    }

    loadMeal();
  }, [id]);

  const handleSave = async () => {
    // Validation
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a meal name');
      return;
    }

    const caloriesNum = parseFloat(calories);
    const proteinNum = parseFloat(protein);
    const carbsNum = parseFloat(carbs);
    const fatsNum = parseFloat(fats);

    if (isNaN(caloriesNum) || caloriesNum < 0) {
      Alert.alert('Error', 'Please enter valid calories');
      return;
    }

    if (!user?.id || !id) {
      Alert.alert('Error', 'Missing required data');
      return;
    }

    await updateMeal(id, {
      name: name.trim(),
      meal_time: mealTime,
      calories: caloriesNum,
      protein: proteinNum || 0,
      carbs: carbsNum || 0,
      fats: fatsNum || 0,
      notes: notes.trim() || undefined,
    });

    router.back();
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Meal',
      'Are you sure you want to delete this meal?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (!id) return;
            await deleteMeal(id, user?.id || '', selectedDate.toISOString().split('T')[0]);
            router.back();
          },
        },
      ]
    );
  };

  const handleCancel = () => {
    router.back();
  };

  if (loading) {
    return (
      <>
        <Header title="Edit Meal" showBack />
        <ScreenLayout>
          <Column>
            <BaseText>Loading...</BaseText>
          </Column>
        </ScreenLayout>
      </>
    );
  }

  return (
    <>
      <Header title="Edit Meal" showBack />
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
              <PrimaryButtonText>Save Changes</PrimaryButtonText>
            </PrimaryButton>
          </ButtonRow>

          <MediumGap />

          <DeleteButton onPress={handleDelete}>
            <DeleteButtonText>Delete Meal</DeleteButtonText>
          </DeleteButton>
        </Column>
      </ScreenLayout>
    </>
  );
}
