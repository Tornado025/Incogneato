import { Migration } from "../migrationMeta"
import { createStreaksTable } from "../schema"

export function addStreaksTableMigration(): Migration {
    return {
        startVersion: 1,
        endVersion: 2,
        queries: [createStreaksTable()],
    }
}
