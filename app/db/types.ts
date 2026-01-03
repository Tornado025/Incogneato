// TypeScript interfaces for database types

export interface User {
    id: string
    created_at: string
    updated_at: string
}

export interface HealthProfile {
    id: number
    user_id: string
    age: number | null
    weight: number | null
    height: number | null
    sex: string | null
    activity_level: string | null
    health_conditions: string | null
    created_at: string
    updated_at: string
}

export interface PrivacySettings {
    id: number
    user_id: string
    privacy_mode: 'green' | 'yellow' | 'red'
    created_at: string
    updated_at: string
}

export type GoalType = 'calories' | 'protein' | 'carbs'

export interface DailyGoal {
    id: number
    user_id: string
    goal_type: GoalType
    target_value: number
    min_value: number
    max_value: number
    unit: string
    goal_direction: '>=' | '<='
    template_name: string | null
    created_at: string
    updated_at: string
}

export interface Meal {
    id: string
    user_id: string
    name: string
    meal_date: string
    meal_time: string
    calories: number
    carbs: number
    protein: number
    fats: number | null
    image_uri: string | null
    notes: string | null
    created_at: string
    updated_at: string
}

export interface Biomarker {
    id: string
    user_id: string
    biomarker_type: string
    biomarker_name: string
    value: number
    unit: string
    reference_range: string
    min_value: number
    max_value: number
    log_date: string
    status: string | null
    notes: string | null
    created_at: string
}

export interface DailyNutritionSummary {
    total_calories: number
    total_protein: number
    total_carbs: number
    total_fats: number
    meal_count: number
}

export interface Streak {
    id: number
    user_id: string
    streak_date: string
    goals_met: number
    calories_met: number
    protein_met: number
    carbs_met: number
    current_streak: number
    best_streak: number
    created_at: string
    updated_at: string
}

export interface ApiRequest {
    id: number
    user_id: string
    endpoint: string
    request_data: string | null
    privacy_mode: 'green' | 'yellow' | 'red'
    created_at: string
}

export interface StreakSummary {
    current_streak: number
    best_streak: number
}
