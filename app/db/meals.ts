import { executeSql } from "./db"
import { Meal, DailyNutritionSummary } from "./types"
import { calculateAndUpdateStreak } from "./streaks"

/**
 * Creates a new meal entry in the database.
 * Optimized for AI estimates which might occasionally lack certain fields.
 */
export async function createMeal(meal: Omit<Meal, 'created_at' | 'updated_at'>): Promise<Meal | null> {
    // Ensure we have a unique ID. 
    // If your store doesn't provide one, we generate a short unique string here.
    const mealId = meal.id || `meal_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    
    const sql = `
        INSERT INTO meals 
        (id, user_id, name, meal_date, meal_time, calories, carbs, protein, fats, image_uri, notes, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'));
    `
    
    // Using fallbacks (|| 0 or || null) ensures the SQL doesn't fail on missing data
    const params = [
        mealId,
        meal.user_id,
        meal.name || "Unknown Meal",
        meal.meal_date,
        meal.meal_time,
        meal.calories || 0,
        meal.carbs || 0,
        meal.protein || 0,
        meal.fats || 0,
        meal.image_uri || null,
        meal.notes || null,
    ];

    const response = await executeSql(sql, params);
    
    if (response.error) {
        console.error("Critical: Error creating meal in DB:", response.error);
        return null;
    }
    
    // Trigger streak calculation for this date (runs async, non-blocking)
    calculateAndUpdateStreak(meal.user_id, meal.meal_date).catch(err => 
        console.error("Error updating streak:", err)
    );
    
    return getMealById(mealId);
}

/**
 * Fetches all meals for a specific user on a specific date.
 */
export async function getMealsByUserAndDate(userId: string, date: string): Promise<Meal[]> {
    const sql = `
        SELECT * FROM meals 
        WHERE user_id = ? AND meal_date = ?
        ORDER BY meal_time;
    `
    const response = await executeSql<Meal[]>(sql, [userId, date]);
    return response.data || [];
}

/**
 * Fetches a single meal by its ID.
 */
export async function getMealById(id: string): Promise<Meal | null> {
    const sql = `SELECT * FROM meals WHERE id = ?;`
    const response = await executeSql<Meal[]>(sql, [id]);
    
    if (response.error || !response.data || response.data.length === 0) {
        return null;
    }
    return response.data[0];
}

/**
 * Updates an existing meal with partial data.
 */
export async function updateMeal(
    id: string,
    updates: Partial<Omit<Meal, 'id' | 'user_id' | 'created_at' | 'updated_at'>>
): Promise<boolean> {
    // Get the meal first to know which date to update streaks for
    const existingMeal = await getMealById(id);
    
    const fields: string[] = [];
    const values: any[] = [];
    
    // Dynamically build the update string based on what changed
    const mapping: Record<string, any> = {
        name: updates.name,
        meal_date: updates.meal_date,
        meal_time: updates.meal_time,
        calories: updates.calories,
        carbs: updates.carbs,
        protein: updates.protein,
        fats: updates.fats,
        image_uri: updates.image_uri,
        notes: updates.notes
    };

    Object.keys(mapping).forEach(key => {
        if (mapping[key] !== undefined) {
            fields.push(`${key} = ?`);
            values.push(mapping[key]);
        }
    });
    
    if (fields.length === 0) return false;
    
    fields.push('updated_at = datetime(\'now\')');
    values.push(id); // For the WHERE clause
    
    const sql = `UPDATE meals SET ${fields.join(', ')} WHERE id = ?;`;
    const response = await executeSql(sql, values);
    
    const success = response.error === null && (response.rowsAffected ?? 0) > 0;
    
    // Trigger streak calculation if update was successful and we have the meal data
    if (success && existingMeal) {
        const dateToUpdate = updates.meal_date || existingMeal.meal_date;
        calculateAndUpdateStreak(existingMeal.user_id, dateToUpdate).catch(err =>
            console.error("Error updating streak:", err)
        );
    }
    
    return success;
}

/**
 * Deletes a meal.
 */
export async function deleteMeal(id: string): Promise<boolean> {
    // Get the meal first to know which date to update streaks for
    const existingMeal = await getMealById(id);
    
    const sql = `DELETE FROM meals WHERE id = ?;`;
    const response = await executeSql(sql, [id]);
    const success = response.error === null && (response.rowsAffected ?? 0) > 0;
    
    // Trigger streak calculation if deletion was successful
    if (success && existingMeal) {
        calculateAndUpdateStreak(existingMeal.user_id, existingMeal.meal_date).catch(err =>
            console.error("Error updating streak:", err)
        );
    }
    
    return success;
}

/**
 * Aggregates totals for the dashboard (Calories, Carbs, Protein, Fats).
 */
export async function getDailyNutritionSummary(
    userId: string,
    date: string
): Promise<DailyNutritionSummary> {
    const sql = `
        SELECT 
            COALESCE(SUM(calories), 0) as total_calories,
            COALESCE(SUM(protein), 0) as total_protein,
            COALESCE(SUM(carbs), 0) as total_carbs,
            COALESCE(SUM(fats), 0) as total_fats,
            COUNT(*) as meal_count
        FROM meals 
        WHERE user_id = ? AND meal_date = ?;
    `
    const response = await executeSql<DailyNutritionSummary[]>(sql, [userId, date]);
    
    if (response.error || !response.data || response.data.length === 0) {
        return {
            total_calories: 0,
            total_protein: 0,
            total_carbs: 0,
            total_fats: 0,
            meal_count: 0,
        };
    }
    return response.data[0];
}

/**
 * Range fetching for charts or weekly views.
 */
export async function getMealsByDateRange(userId: string, startDate: string, endDate: string): Promise<Meal[]> {
    const sql = `
        SELECT * FROM meals 
        WHERE user_id = ? AND meal_date >= ? AND meal_date <= ?
        ORDER BY meal_date, meal_time;
    `
    const response = await executeSql<Meal[]>(sql, [userId, startDate, endDate]);
    return response.data || [];
}
