import { Migration } from "../migrationMeta"

export function updateDailyGoalsAddDirectionMigration(): Migration {
    return {
        startVersion: 2,
        endVersion: 3,
        queries: [
            // Add goal_direction column with default '>='
            `ALTER TABLE daily_goals ADD COLUMN goal_direction TEXT NOT NULL DEFAULT '>=';`,
            
            // Update existing records based on goal type
            // Calories and carbs should use '<=' (stay under target)
            // Protein should use '>=' (meet or exceed target)
            `UPDATE daily_goals SET goal_direction = '<=' WHERE goal_type IN ('calories', 'carbs');`,
            `UPDATE daily_goals SET goal_direction = '>=' WHERE goal_type = 'protein';`,
            
            // Delete any fats goals that might exist
            `DELETE FROM daily_goals WHERE goal_type = 'fats';`,
        ],
    }
}
