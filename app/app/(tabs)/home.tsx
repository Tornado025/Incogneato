import React, { useEffect, useMemo, useState } from "react"
import { useRouter } from "expo-router"
import styled from "styled-components/native"
import MaterialIcons from "@expo/vector-icons/MaterialIcons"
import DateSelector from "../../components/DateSelector"
import FoodCamera from "../../components/FoodCamera"
import Header from "../../components/Header"
import { CardBase } from "../../components/styles/card"
import { Column, MediumGap, Row, ScreenLayout, SmallGap } from "../../components/styles/layouts"
import { BaseText, BoldText, Heading1Text, Heading2Text, LabelText } from "../../components/styles/typography"
import { useAuthStore } from "../../store/auth"
import { useMealStore } from "../../store/meals"
import { useHealthStore } from "../../store/health"
import { usePrivacyStore } from "../../store/privacy"
import { CameraCapturedPicture } from "expo-camera/build/Camera.types"
import { makeApiCall } from "../../utils/api"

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
	text-align: center;
`

const MealRow = styled(Row)`
	padding: 12px 0;
	border-bottom-width: 1px;
	border-bottom-color: ${({ theme }) => theme.colors.border};
	justify-content: space-between;
	align-items: center;
	width: 100%;
	gap: 8px;
`

const MealDetails = styled(Column)`
	flex: 1;
	align-items: center;
	gap: 4px;
`

const MealInfo = styled(Column)`
	gap: 4px;
	flex: 1;
	align-items: center;
`

const EditMealButton = styled.TouchableOpacity`
	padding: 8px;
	border-radius: 8px;
	background-color: ${({ theme }) => theme.colors.surface};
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
	const router = useRouter()
	const { user } = useAuthStore()
	const { meals, dailyStats, selectedDate, setSelectedDate, loadMeals, addMeal } = useMealStore()
	const { dailyGoals, loadDailyGoals } = useHealthStore()
	const { privacyMode, loadPrivacySettings } = usePrivacyStore()
	const [showCamera, setShowCamera] = useState(false)

	const greeting = useMemo(() => {
		const hour = new Date().getHours()
		if (hour < 12) return "Good Morning"
		if (hour < 18) return "Good Afternoon"
		return "Good Evening"
	}, [])

	// Load meals when user or date changes
	useEffect(() => {
		if (user?.id) {
			loadMeals(user.id, selectedDate)
			loadDailyGoals(user.id)
			loadPrivacySettings(user.id)
		}
	}, [user?.id, selectedDate])

	// Calculate goals from dailyGoals
	const goalsMap = useMemo(() => {
		const map: Record<string, number> = {}
		dailyGoals.forEach((goal) => {
			map[goal.goal_type] = goal.target_value
		})
		return map
	}, [dailyGoals])

	const dailyStatsDisplay = {
		calories: { current: Math.round(dailyStats.total_calories), goal: goalsMap.calories || 2000 },
		carbs: { current: Math.round(dailyStats.total_carbs), goal: goalsMap.carbs || 250 },
		protein: { current: Math.round(dailyStats.total_protein), goal: goalsMap.protein || 150 },
	}

	const handleAddImage = () => {
		setShowCamera(true)
	}

	const [isAnalyzing, setIsAnalyzing] = useState(false) // Add a loading state

	const handleCapture = async (photo: CameraCapturedPicture) => {
		setShowCamera(false)
		setIsAnalyzing(true)

		if (!user?.id) {
			setIsAnalyzing(false)
			return
		}

		try {
			const base64Image = photo.base64

			// Use centralized API utility that checks privacy mode and logs requests
			const stats = await makeApiCall(
				{
					userId: user.id,
					privacyMode,
					endpoint: "https://dtl-api.d.p.ranjithrd.in/api/v1/stats",
					requestData: { image: "base64_image_data" }, // Don't log full image
					apiType: "scan-food",
				},
				async () => {
					const response = await fetch("https://dtl-api.d.p.ranjithrd.in/api/v1/stats", {
						method: "POST",
						headers: {
							"Content-Type": "application/json",
						},
						body: JSON.stringify({
							image: base64Image,
						}),
					})

					if (!response.ok) {
						const error = await response.json()
						throw new Error(error.detail || "Server error")
					}

					return await response.json()
				}
			)

			if (stats) {
				await addMeal({
					id: `meal_${Date.now()}`,
					user_id: user.id,
					name: stats.name,
					calories: stats.calories,
					carbs: stats.carbs,
					protein: stats.protein,
					fats: stats.fats || 0,
					image_uri: photo.uri,
					meal_date: selectedDate.toISOString().split("T")[0],
					meal_time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false }),
					notes: "AI Generated",
				})
			}
		} catch (error) {
			console.error("AI Error:", error)
			alert("Error analyzing image: " + (error instanceof Error ? error.message : "Unknown error"))
		} finally {
			setIsAnalyzing(false)
		}
	}

	const handleAddText = () => {
		router.push("/add-meal")
	}
	const handleEditMeal = (mealId: string) => {
		// Navigate to edit meal screen with meal ID
		router.push(`/edit-meal?id=${mealId}`)
	}
	return (
		<>
			<FoodCamera visible={showCamera} onCapture={handleCapture} onCancel={() => setShowCamera(false)} />
			<Header title="Home" isHomeScreen={true} />
			<ScreenLayout>
				<Column>
					<GreetingText>{greeting}!</GreetingText>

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
								<StatValue>{dailyStatsDisplay.calories.current}</StatValue>
								<StatGoal>/ {dailyStatsDisplay.calories.goal}</StatGoal>
							</StatContainer>
							<StatContainer>
								<StatLabel>Carbs</StatLabel>
								<StatValue>{dailyStatsDisplay.carbs.current}g</StatValue>
								<StatGoal>/ {dailyStatsDisplay.carbs.goal}g</StatGoal>
							</StatContainer>
							<StatContainer>
								<StatLabel>Protein</StatLabel>
								<StatValue>{dailyStatsDisplay.protein.current}g</StatValue>
								<StatGoal>/ {dailyStatsDisplay.protein.goal}g</StatGoal>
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
							<MealRow key={meal.id || index}>
								<MealDetails>
									<BoldText style={{ textAlign: "center" }}>{meal.name}</BoldText>
									<MealTime>{meal.meal_time}</MealTime>
								</MealDetails>
								<MealInfo>
									<MealStat style={{ textAlign: "center" }}>{Math.round(meal.calories)} cal</MealStat>
									<MealStat style={{ textAlign: "center" }}>{Math.round(meal.carbs)}g carbs</MealStat>
									<MealStat style={{ textAlign: "center" }}>
										{Math.round(meal.protein)}g protein
									</MealStat>
								</MealInfo>
								<EditMealButton onPress={() => handleEditMeal(meal.id)}>
									<MaterialIcons name="edit" size={20} color="#2196F3" />
								</EditMealButton>
							</MealRow>
						))}
					</CardBase>
				</Column>
			</ScreenLayout>
		</>
	)
}
