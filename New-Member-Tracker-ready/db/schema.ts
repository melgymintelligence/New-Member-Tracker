import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const members = sqliteTable(
  "members",
  {
    id: integer("id").primaryKey(),
    name: text("name").notNull(),
    type: text("type").notNull().default(""),
    week: integer("week").notNull().default(0),
    days: integer("days").notNull().default(0),
    ksEnd: text("ks_end").notNull().default(""),
    status: text("status").notNull().default(""),
    attendance1: integer("attendance1"),
    attendance2: integer("attendance2"),
    attendance3: integer("attendance3"),
    attendance4: integer("attendance4"),
    outreachBy: text("outreach_by").notNull().default(""),
    method: text("method").notNull().default(""),
    notes: text("notes").notNull().default(""),
    segment: text("segment").notNull().default(""),
    updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    index("members_week_idx").on(table.week),
    index("members_status_idx").on(table.status),
  ],
);
