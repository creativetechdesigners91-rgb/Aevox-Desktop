import {
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const fileNodesTable = pgTable("file_nodes", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'folder' | 'file'
  parentId: integer("parent_id"),
  content: text("content"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const insertFileNodeSchema = createInsertSchema(fileNodesTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertFileNode = z.infer<typeof insertFileNodeSchema>;
export type FileNode = typeof fileNodesTable.$inferSelect;
