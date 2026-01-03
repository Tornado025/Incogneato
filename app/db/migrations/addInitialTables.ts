import { Migration } from "../migrationMeta"
import {
    createUsersTable,
    createHealthProfilesTable,
    createPrivacySettingsTable,
    createDailyGoalsTable,
    createDailyGoalsIndexes,
    createMealsTable,
    createMealsIndexes,
    createBiomarkersTable,
    createBiomarkersIndexes,
} from "../schema"

export function addInitialTablesMigration(): Migration {
    return {
        startVersion: 0,
        endVersion: 1,
        queries: [
            createUsersTable(),
            createHealthProfilesTable(),
            createPrivacySettingsTable(),
            createDailyGoalsTable(),
            ...createDailyGoalsIndexes(),
            createMealsTable(),
            ...createMealsIndexes(),
            createBiomarkersTable(),
            ...createBiomarkersIndexes(),
        ],
    }
}
