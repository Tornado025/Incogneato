import { getDatabase } from "./db"
import { DailyGoal, Streak, StreakSummary } from "./types"

/**
 * Calculate and update streak for a specific date
 * This function is idempotent - can be called multiple times for the same date
 */
export async function calculateAndUpdateStreak(
    userId: string,
    date: string,
): Promise<void> {
    const db = await getDatabase()
    if (!db) throw new Error("Database not initialized")

    await db.withTransactionAsync(async () => {
        // Get daily goals with direction
        const goalsResult = await db.getAllAsync<DailyGoal>(
            `SELECT * FROM daily_goals WHERE user_id = ?`,
            [userId],
        )

        const goals: Record<string, { target: number; direction: '>=' | '<=' }> = {}
        goalsResult.forEach((goal) => {
            goals[goal.goal_type] = {
                target: goal.target_value,
                direction: goal.goal_direction
            }
        })

        // Get daily nutrition summary for the date
        const summaryResult = await db.getFirstAsync<{
            total_calories: number
            total_protein: number
            total_carbs: number
        }>(
            `SELECT 
                COALESCE(SUM(calories), 0) as total_calories,
                COALESCE(SUM(protein), 0) as total_protein,
                COALESCE(SUM(carbs), 0) as total_carbs
            FROM meals 
            WHERE user_id = ? AND meal_date = ?`,
            [userId, date],
        )

        if (!summaryResult) {
            // No meals for this date, mark as not met
            await upsertStreakRecord(userId, date, 0, 0, 0, 0)
            return
        }

        // Check if goals are met based on direction
        const caloriesMet = goals.calories 
            ? (goals.calories.direction === '<=' 
                ? summaryResult.total_calories <= goals.calories.target 
                : summaryResult.total_calories >= goals.calories.target)
            ? 1 : 0
            : 0
            
        const proteinMet = goals.protein
            ? (goals.protein.direction === '>=' 
                ? summaryResult.total_protein >= goals.protein.target 
                : summaryResult.total_protein <= goals.protein.target)
            ? 1 : 0
            : 0
            
        const carbsMet = goals.carbs
            ? (goals.carbs.direction === '<=' 
                ? summaryResult.total_carbs <= goals.carbs.target 
                : summaryResult.total_carbs >= goals.carbs.target)
            ? 1 : 0
            : 0

        // All goals must be met for the day to count
        const goalsMet = caloriesMet && proteinMet && carbsMet ? 1 : 0

        // Upsert the streak record
        await upsertStreakRecord(
            userId,
            date,
            goalsMet,
            caloriesMet,
            proteinMet,
            carbsMet,
        )

        // Recalculate streaks for the user
        await recalculateUserStreaks(userId)
    })
}

/**
 * Upsert a streak record for a specific date
 * This ensures idempotency - calling multiple times with same data won't create duplicates
 */
async function upsertStreakRecord(
    userId: string,
    date: string,
    goalsMet: number,
    caloriesMet: number,
    proteinMet: number,
    carbsMet: number = 0,
): Promise<void> {
    const db = await getDatabase()
    if (!db) throw new Error("Database not initialized")

    await db.runAsync(
        `INSERT INTO streaks (user_id, streak_date, goals_met, calories_met, protein_met, carbs_met, current_streak, best_streak)
        VALUES (?, ?, ?, ?, ?, ?, 0, 0)
        ON CONFLICT(user_id, streak_date) 
        DO UPDATE SET 
            goals_met = excluded.goals_met,
            calories_met = excluded.calories_met,
            protein_met = excluded.protein_met,
            carbs_met = excluded.carbs_met,
            updated_at = datetime('now')`,
        [userId, date, goalsMet, caloriesMet, proteinMet, carbsMet],
    )
}

/**
 * Recalculate current and best streaks for a user using efficient SQL
 * This scans all streak records and updates current_streak and best_streak
 */
async function recalculateUserStreaks(userId: string): Promise<void> {
    const db = await getDatabase()
    if (!db) throw new Error("Database not initialized")

    // Get all streak records ordered by date
    const records = await db.getAllAsync<Streak>(
        `SELECT * FROM streaks 
        WHERE user_id = ? 
        ORDER BY streak_date ASC`,
        [userId],
    )

    if (records.length === 0) {
        return
    }

    let currentStreak = 0
    let bestStreak = 0
    let tempStreak = 0
    const today = new Date().toISOString().split("T")[0]

    // Calculate streaks
    for (let i = 0; i < records.length; i++) {
        const record = records[i]

        if (record.goals_met === 1) {
            tempStreak++
            bestStreak = Math.max(bestStreak, tempStreak)
        } else {
            tempStreak = 0
        }
    }

    // Calculate current streak (must end on today or yesterday)
    tempStreak = 0
    let foundToday = false
    let foundYesterday = false

    for (let i = records.length - 1; i >= 0; i--) {
        const record = records[i]
        const recordDate = record.streak_date

        // Check if this is today
        if (recordDate === today) {
            foundToday = true
            if (record.goals_met === 1) {
                tempStreak++
            } else {
                break
            }
        }
        // Check if this is yesterday
        else if (
            recordDate ===
            new Date(Date.now() - 24 * 60 * 60 * 1000)
                .toISOString()
                .split("T")[0]
        ) {
            foundYesterday = true
            if (record.goals_met === 1) {
                tempStreak++
            } else {
                break
            }
        }
        // If we've checked today and yesterday, process older dates
        else if (foundToday || foundYesterday) {
            if (record.goals_met === 1) {
                tempStreak++
            } else {
                break
            }
        } else {
            // This record is older than yesterday and we haven't found today/yesterday yet
            break
        }
    }

    currentStreak = tempStreak

    // Update all records with the calculated streaks
    await db.runAsync(
        `UPDATE streaks 
        SET current_streak = ?, best_streak = ?, updated_at = datetime('now')
        WHERE user_id = ?`,
        [currentStreak, bestStreak, userId],
    )
}

/**
 * Get streak summary for a user
 */
export async function getStreakSummary(
    userId: string,
): Promise<StreakSummary> {
    const db = await getDatabase()
    if (!db) throw new Error("Database not initialized")

    const result = await db.getFirstAsync<{
        current_streak: number
        best_streak: number
    }>(
        `SELECT current_streak, best_streak 
        FROM streaks 
        WHERE user_id = ? 
        ORDER BY streak_date DESC 
        LIMIT 1`,
        [userId],
    )

    if (!result) {
        return { current_streak: 0, best_streak: 0 }
    }

    return {
        current_streak: result.current_streak,
        best_streak: result.best_streak,
    }
}

/**
 * Get streak history for a user (last N days)
 */
export async function getStreakHistory(
    userId: string,
    days: number = 30,
): Promise<Streak[]> {
    const db = await getDatabase()
    if (!db) throw new Error("Database not initialized")

    const records = await db.getAllAsync<Streak>(
        `SELECT * FROM streaks 
        WHERE user_id = ? 
        ORDER BY streak_date DESC 
        LIMIT ?`,
        [userId, days],
    )

    return records
}

/**
 * Delete all streak data for a user
 */
export async function deleteUserStreaks(userId: string): Promise<void> {
    const db = await getDatabase()
    if (!db) throw new Error("Database not initialized")

    await db.runAsync(`DELETE FROM streaks WHERE user_id = ?`, [userId])
}
