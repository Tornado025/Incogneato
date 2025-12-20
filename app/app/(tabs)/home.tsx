import React, { useMemo, useState } from "react"
import styled from "styled-components/native"
import DateSelector from "../../components/DateSelector"
import FoodCamera from "../../components/FoodCamera"
import Header from "../../components/Header"
import { SecondaryButton, SecondaryButtonText } from "../../components/styles/button"
import { CardBase } from "../../components/styles/card"
import { Column, MediumGap, Row, ScreenLayout, SmallGap } from "../../components/styles/layouts"
import { BaseText, BoldText, Heading1Text, Heading2Text, LabelText } from "../../components/styles/typography"
import { useAuthStore } from "../../store/auth"

const GreetingText = styled(Heading1Text)`
	font-size: 16px;
	text-align: center;
`

const StatContainer = styled.View`
	flex: 1;
	align-items: center;
	justify-content: center;
	padding: 16px;
`

const StatLabel = styled(LabelText)`
	font-size: 14px;
	text-align: center;
	margin-bottom: 8px;
`

const StatValue = styled(BoldText)`
	font-size: 22px;
	text-align: center;
`

const StatGoal = styled(BoldText)`
	font-size: 16px;
	text-align: center;
	color: ${({ theme }) => theme.colors.disabledText};
`

const MealTime = styled(BaseText)`
	font-size: 14px;
	color: ${({ theme }) => theme.colors.disabledText};
`

const MealRow = styled(Column)`
	padding: 12px 0;
	border-bottom-width: 1px;
	border-bottom-color: ${({ theme }) => theme.colors.border};
	justify-content: space-between;
	align-items: flex-start;
	width: 100%;
    gap: 8px;
`

const MealDetails = styled(Column)`
	flex-shrink: 0;
	align-items: flex-start;
    width: 50%;
`

const MealInfo = styled(Row)`
	gap: 16px;
	flex-shrink: 0;
`

const MealStat = styled(BaseText)`
	font-size: 13px;
`

const InputButton = styled.TouchableOpacity`
	padding: 16px;
	border-radius: 12px;
	border: 2px dashed ${({ theme }) => theme.colors.border};
	align-items: center;
	justify-content: center;
	margin-bottom: 12px;
`

const InputButtonText = styled(BaseText)`
	color: ${({ theme }) => theme.colors.primary};
	font-family: ${({ theme }) => theme.fonts.medium.fontFamily};
`

export default function HomeScreen() {
	const { user, signOut } = useAuthStore()
	const [showCamera, setShowCamera] = useState(false)
	const [selectedDate, setSelectedDate] = useState(new Date())

	const greeting = useMemo(() => {
		const hour = new Date().getHours()
		if (hour < 12) return "Good Morning"
		if (hour < 18) return "Good Afternoon"
		return "Good Evening"
	}, [])

	// Dummy data for today's meals
	const meals = [
		{ time: "8:30 AM", name: "Idli", calories: 420, carbs: 52, protein: 18 },
		{ time: "12:45 PM", name: "Biriyani", calories: 680, carbs: 72, protein: 42 },
		{ time: "3:00 PM", name: "Burrito", calories: 150, carbs: 20, protein: 5 },
	]

	const dailyStats = {
		calories: { current: 1250, goal: 2000 },
		carbs: { current: 144, goal: 250 },
		protein: { current: 65, goal: 150 },
	}

	const handleAddImage = () => {
		setShowCamera(true)
	}

	const handleCapture = (photo: any) => {
		console.log("Photo captured:", photo)
		setShowCamera(false)
		// TODO: Process the photo and extract nutrition info
	}

	const handleAddText = () => {
		// TODO: Implement text input
		console.log("Add text")
	}

	return (
		<>
			<FoodCamera
				visible={showCamera}
				onCapture={handleCapture}
				onCancel={() => setShowCamera(false)}
			/>
			<Header title="Home" isHomeScreen={true} />
			<ScreenLayout>
				<Column>
					<GreetingText>
						{greeting}
						{user ? `, ${user.name}` : ""}!
					</GreetingText>

					<SmallGap />

					<DateSelector date={selectedDate} setDate={setSelectedDate} />

					<MediumGap />

					{/* Input Section */}
					<CardBase>
						<Heading2Text>Add Your Reading</Heading2Text>
						<SmallGap />
						<InputButton onPress={handleAddImage}>
							<InputButtonText>📷 Upload Food Image</InputButtonText>
						</InputButton>
						<InputButton onPress={handleAddText}>
							<InputButtonText>✏️ Enter Meal Details</InputButtonText>
						</InputButton>
					</CardBase>

					<MediumGap />

					{/* Daily Stats */}
					<CardBase>
						<Row>
							<StatContainer>
								<StatLabel>Calories</StatLabel>
								<StatValue>{dailyStats.calories.current}</StatValue>
								<StatGoal>/ {dailyStats.calories.goal}</StatGoal>
							</StatContainer>
							<StatContainer>
								<StatLabel>Carbs</StatLabel>
								<StatValue>{dailyStats.carbs.current}g</StatValue>
								<StatGoal>/ {dailyStats.carbs.goal}g</StatGoal>
							</StatContainer>
							<StatContainer>
								<StatLabel>Protein</StatLabel>
								<StatValue>{dailyStats.protein.current}g</StatValue>
								<StatGoal>/ {dailyStats.protein.goal}g</StatGoal>
							</StatContainer>
						</Row>
					</CardBase>

					<MediumGap />

					{/* Today's Meals */}
					<CardBase>
						<Row style={{ justifyContent: "space-between", alignItems: "center" }}>
							<Heading2Text>Today&apos;s Meals</Heading2Text>
							<BaseText style={{ fontSize: 14, color: "#888" }}>
								{meals.length} {meals.length === 1 ? "meal" : "meals"}
							</BaseText>
						</Row>
						<SmallGap />
						{meals.map((meal, index) => (
							<MealRow key={index}>
								<MealDetails>
									<BoldText>{meal.name}</BoldText>
									<MealTime>{meal.time}</MealTime>
								</MealDetails>
								<MealInfo>
									<MealStat>{meal.calories} cal</MealStat>
									<MealStat>{meal.carbs}g carbs</MealStat>
									<MealStat>{meal.protein}g protein</MealStat>
								</MealInfo>
							</MealRow>
						))}
					</CardBase>

					{user && (
						<>
							<MediumGap />
							<SecondaryButton onPress={signOut}>
								<SecondaryButtonText>Sign Out</SecondaryButtonText>
							</SecondaryButton>
						</>
					)}
				</Column>
			</ScreenLayout>
		</>
	)
}
