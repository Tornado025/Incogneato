import { create } from "zustand"
import {
	getMealsByUserAndDate,
	createMeal as dbCreateMeal,
	updateMeal as dbUpdateMeal,
	deleteMeal as dbDeleteMeal,
	getDailyNutritionSummary,
} from "../db/meals"
import { Meal, DailyNutritionSummary } from "../db/types"

interface MealState {
	meals: Meal[]
	selectedDate: Date
	dailyStats: DailyNutritionSummary
	isLoading: boolean
	setSelectedDate: (date: Date) => void
	loadMeals: (userId: string, date: Date) => Promise<void>
	addMeal: (meal: Omit<Meal, "created_at" | "updated_at">) => Promise<void>
	updateMeal: (
		id: string,
		updates: Partial<Omit<Meal, "id" | "user_id" | "created_at" | "updated_at">>
	) => Promise<void>
	deleteMeal: (id: string, userId: string, date: Date) => Promise<void>
}

const formatDate = (date: Date): string => {
	if (date && typeof date.toISOString === "function") return date.toISOString().split("T")[0]
}

export const useMealStore = create<MealState>((set, get) => ({
	meals: [],
	selectedDate: new Date(),
	dailyStats: {
		total_calories: 0,
		total_protein: 0,
		total_carbs: 0,
		total_fats: 0,
		meal_count: 0,
	},
	isLoading: false,

	setSelectedDate: (date: Date) => {
		set({ selectedDate: date })
	},

	loadMeals: async (userId: string, date: Date) => {
		set({ isLoading: true })
		try {
			const dateStr = formatDate(date)
			const meals = await getMealsByUserAndDate(userId, dateStr)
			const stats = await getDailyNutritionSummary(userId, dateStr)
			set({ meals, dailyStats: stats, isLoading: false })
		} catch (error) {
			console.error("Failed to load meals:", error)
			set({ isLoading: false })
		}
	},

	addMeal: async (meal) => {
		try {
			// Optimistic update
			set((state) => ({ meals: [...state.meals, meal as Meal] }))

			const result = await dbCreateMeal(meal)
			if (result) {
				// Reload to get accurate data
				const dateStr = formatDate(new Date(meal.meal_date))
				const meals = await getMealsByUserAndDate(meal.user_id, dateStr)
				const stats = await getDailyNutritionSummary(meal.user_id, dateStr)
				set({ meals, dailyStats: stats })
			}
		} catch (error) {
			console.error("Failed to add meal:", error)
			// Rollback optimistic update
			set((state) => ({ meals: state.meals.filter((m) => m.id !== meal.id) }))
		}
	},

	updateMeal: async (id, updates) => {
		try {
			// Optimistic update
			set((state) => ({
				meals: state.meals.map((m) => (m.id === id ? { ...m, ...updates } : m)),
			}))

			const success = await dbUpdateMeal(id, updates)
			if (!success) {
				// Rollback if failed
				const meal = get().meals.find((m) => m.id === id)
				if (meal) {
					const dateStr = formatDate(new Date(meal.meal_date))
					const meals = await getMealsByUserAndDate(meal.user_id, dateStr)
					set({ meals })
				}
			}
		} catch (error) {
			console.error("Failed to update meal:", error)
		}
	},

	deleteMeal: async (id, userId, date) => {
		try {
			// Optimistic update
			set((state) => ({ meals: state.meals.filter((m) => m.id !== id) }))

			const success = await dbDeleteMeal(id)
			if (success) {
				// Reload stats
				const dateStr = formatDate(date)
				const stats = await getDailyNutritionSummary(userId, dateStr)
				set({ dailyStats: stats })
			} else {
				// Rollback
				const dateStr = formatDate(date)
				const meals = await getMealsByUserAndDate(userId, dateStr)
				set({ meals })
			}
		} catch (error) {
			console.error("Failed to delete meal:", error)
		}
	},
}))
