import { pgTable, text, serial, integer, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

// AI Agents table
export const agents = pgTable("agents", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  department: text("department").notNull(),
  icon: text("icon").notNull(),
  color: text("color").default("bg-blue-500").notNull(),
  systemPrompt: text("system_prompt").notNull(),
  isPrebuilt: boolean("is_prebuilt").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  settings: jsonb("settings").notNull(),
});

export const insertAgentSchema = createInsertSchema(agents).pick({
  name: true,
  description: true,
  department: true,
  icon: true,
  color: true,
  systemPrompt: true,
  isPrebuilt: true,
  settings: true,
});

// Knowledge Base Sources
export const knowledgeSources = pgTable("knowledge_sources", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'file', 'url', 'text'
  content: text("content").notNull(), // For URLs and text input
  originalFileName: text("original_file_name"), // For file uploads
  createdAt: timestamp("created_at").defaultNow().notNull(),
  processed: boolean("processed").default(false).notNull(),
});

export const insertKnowledgeSourceSchema = createInsertSchema(knowledgeSources).pick({
  name: true,
  type: true,
  content: true,
  originalFileName: true,
});

// Chat Sessions
export const chatSessions = pgTable("chat_sessions", {
  id: serial("id").primaryKey(),
  agentId: integer("agent_id").notNull(),
  title: text("title").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertChatSessionSchema = createInsertSchema(chatSessions).pick({
  agentId: true,
  title: true,
});

// Chat Messages
export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull(),
  role: text("role").notNull(), // 'user' or 'assistant'
  content: text("content").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).pick({
  sessionId: true,
  role: true,
  content: true,
});

// Voice Settings
export const voiceSettings = pgTable("voice_settings", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  voice: text("voice").notNull(),
  rate: jsonb("rate").notNull().$type<number>(),
  pitch: jsonb("pitch").notNull().$type<number>(),
  volume: jsonb("volume").notNull().$type<number>(),
  isDefault: boolean("is_default").default(false).notNull(),
});

export const insertVoiceSettingsSchema = createInsertSchema(voiceSettings).pick({
  name: true,
  voice: true,
  rate: true,
  pitch: true,
  volume: true,
  isDefault: true,
});

// Export types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertAgent = z.infer<typeof insertAgentSchema>;
export type Agent = typeof agents.$inferSelect;

export type InsertKnowledgeSource = z.infer<typeof insertKnowledgeSourceSchema>;
export type KnowledgeSource = typeof knowledgeSources.$inferSelect;

export type InsertChatSession = z.infer<typeof insertChatSessionSchema>;
export type ChatSession = typeof chatSessions.$inferSelect;

export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;

export type InsertVoiceSettings = z.infer<typeof insertVoiceSettingsSchema>;
export type VoiceSettings = typeof voiceSettings.$inferSelect;

// Email Drafts
export const emailDrafts = pgTable("email_drafts", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  subject: text("subject").notNull(),
  content: text("content").notNull(),
  htmlContent: text("html_content"),
  agentId: integer("agent_id").references(() => agents.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertEmailDraftSchema = createInsertSchema(emailDrafts).pick({
  name: true,
  subject: true,
  content: true,
  htmlContent: true,
  agentId: true,
});

// Email Schedules
export const emailSchedules = pgTable("email_schedules", {
  id: serial("id").primaryKey(),
  draftId: integer("draft_id").references(() => emailDrafts.id),
  scheduledFor: timestamp("scheduled_for").notNull(),
  recipients: text("recipients").notNull(), // JSON array of email addresses
  status: text("status").notNull().default("pending"), // pending, sent, cancelled
  createdAt: timestamp("created_at").defaultNow(),
  sentAt: timestamp("sent_at"),
});

export const insertEmailScheduleSchema = createInsertSchema(emailSchedules).pick({
  draftId: true,
  recipients: true,
}).extend({
  scheduledFor: z.string().transform((str) => new Date(str)),
  status: z.string().optional(),
});

export type InsertEmailDraft = z.infer<typeof insertEmailDraftSchema>;
export type EmailDraft = typeof emailDrafts.$inferSelect;

export type InsertEmailSchedule = z.infer<typeof insertEmailScheduleSchema>;
export type EmailSchedule = typeof emailSchedules.$inferSelect;

// Department types for use in the application
export const departmentList = [
  'sales', 
  'marketing', 
  'business_analysis', 
  'testing',
  'ui_ux_design', 
  'hr',
  'accounting',
  'administration'
] as const;

export type Department = typeof departmentList[number];

// Knowledge source types
export const knowledgeSourceTypes = ['file', 'url', 'text'] as const;
export type KnowledgeSourceType = typeof knowledgeSourceTypes[number];
