import { executeSql } from "./db"
import { DailyGoal, GoalType } from "./types"

export async function upsertDailyGoals(
    userId: string,
    goals: {
        goal_type: GoalType
        target_value: number
        min_value: number
        max_value: number
        unit: string
        template_name?: string | null
    }[]
): Promise<boolean> {
    try {
        for (const goal of goals) {
            const sql = `
                INSERT INTO daily_goals 
                (user_id, goal_type, target_value, min_value, max_value, unit, template_name, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
                ON CONFLICT(user_id, goal_type) 
                DO UPDATE SET
                    target_value = excluded.target_value,
                    min_value = excluded.min_value,
                    max_value = excluded.max_value,
                    unit = excluded.unit,
                    template_name = excluded.template_name,
                    updated_at = datetime('now');
            `
            
            const response = await executeSql(sql, [
                userId,
                goal.goal_type,
                goal.target_value,
                goal.min_value,
                goal.max_value,
                goal.unit,
                goal.template_name || null,
            ])
            
            if (response.error) {
                console.error("Error upserting daily goal:", response.error)
                return false
            }
        }
        
        return true
    } catch (error) {
        console.error("Error upserting daily goals:", error)
        return false
    }
}

export async function getDailyGoals(userId: string): Promise<DailyGoal[]> {
    const sql = `SELECT * FROM daily_goals WHERE user_id = ? ORDER BY id;`
    
    const response = await executeSql<DailyGoal[]>(sql, [userId])
    
    if (response.error || !response.data) {
        return []
    }
    
    return response.data
}

export async function deleteDailyGoal(userId: string, goalType: GoalType): Promise<boolean> {
    const sql = `DELETE FROM daily_goals WHERE user_id = ? AND goal_type = ?;`
    
    const response = await executeSql(sql, [userId, goalType])
    
    return response.error === null && (response.rowsAffected ?? 0) > 0
}
