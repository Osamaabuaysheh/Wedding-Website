import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const guestPhotoTable = pgTable("guest_photos", {
  id: serial("id").primaryKey(),
  uploaderName: text("uploader_name"),
  objectPath: text("object_path").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertGuestPhotoSchema = createInsertSchema(guestPhotoTable).omit({ id: true, createdAt: true });
export type InsertGuestPhoto = z.infer<typeof insertGuestPhotoSchema>;
export type GuestPhoto = typeof guestPhotoTable.$inferSelect;
