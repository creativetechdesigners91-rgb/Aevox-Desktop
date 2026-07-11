import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const desktopSettingsTable = pgTable("desktop_settings", {
  id: serial("id").primaryKey(),
  wallpaper: text("wallpaper").notNull().default("aurora"),
  theme: text("theme").notNull().default("light"),
  accentColor: text("accent_color").notNull().default("#0A84FF"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const insertDesktopSettingsSchema = createInsertSchema(
  desktopSettingsTable,
).omit({
  id: true,
  updatedAt: true,
});
export type InsertDesktopSettings = z.infer<
  typeof insertDesktopSettingsSchema
>;
export type DesktopSettings = typeof desktopSettingsTable.$inferSelect;
