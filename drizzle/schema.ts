import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, json, bigint } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "business", "super_admin"]).default("user").notNull(),
  businessId: int("businessId"), // Links user to a business
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Businesses table - stores business information for multi-tenancy
 */
export const businesses = mysqlTable("businesses", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  ownerEmail: varchar("ownerEmail", { length: 320 }).notNull(),
  category: mysqlEnum("category", [
    "saas",
    "ecommerce",
    "healthcare",
    "finance",
    "education",
    "consulting",
    "real_estate",
    "manufacturing",
    "retail",
    "other"
  ]).notNull(),
  status: mysqlEnum("status", ["active", "inactive", "pending"]).default("pending").notNull(),
  invitationSent: mysqlEnum("invitationSent", ["yes", "no"]).default("no").notNull(),
  invitationAccepted: mysqlEnum("invitationAccepted", ["yes", "no"]).default("no").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Business = typeof businesses.$inferSelect;
export type InsertBusiness = typeof businesses.$inferInsert;

/**
 * Interviews table - stores all interview configurations
 */
export const interviews = mysqlTable("interviews", {
  id: varchar("id", { length: 64 }).primaryKey(),
  createdBy: int("createdBy").notNull(),
  businessId: int("businessId"), // Links interview to a business
  intervieweeName: text("intervieweeName").notNull(),
  intervieweeEmail: varchar("intervieweeEmail", { length: 320 }),
  intervieweePhone: varchar("intervieweePhone", { length: 20 }), // Cell phone number
  intervieweeDescription: text("intervieweeDescription"), // Context about the interviewee
  internalContact: text("internalContact"), // Internal point of contact name
  internalContactEmail: varchar("internalContactEmail", { length: 320 }), // Internal POC email
  companyName: text("companyName").notNull(),
  businessType: mysqlEnum("businessType", ["b2b", "b2c"]).notNull(),
  industry: varchar("industry", { length: 100 }).notNull(),
  interviewType: mysqlEnum("interviewType", ["initial", "deep-dive"]).default("initial").notNull(),
  audioOnly: mysqlEnum("audioOnly", ["yes", "no"]).default("no").notNull(),
  goals: json("goals").$type<string[]>(), // Array of 1-3 interview goals
  customQuestions: json("customQuestions").$type<{ id: string; text: string; order: number }[]>(), // Array of custom question objects
  allowVideoDisable: mysqlEnum("allowVideoDisable", ["yes", "no"]).default("no").notNull(),
  requireNameConfirmation: mysqlEnum("requireNameConfirmation", ["yes", "no"]).default("no").notNull(),
  expectedDuration: int("expectedDuration").default(30).notNull(), // minutes
  expirationDate: timestamp("expirationDate"),
  status: mysqlEnum("status", [
    "designed",
    "sent", 
    "scheduled",
    "started",
    "in_progress",
    "following_up",
    "short_interview",
    "request_long_interview",
    "long_interview",
    "completed",
    "send_to_tacklebox",
    "sent_to_tacklebox",
    "expired",
    "failed"
  ]).default("designed").notNull(),
  uniqueLink: varchar("uniqueLink", { length: 128 }).notNull().unique(),
  dailyRoomUrl: text("dailyRoomUrl"),
  dailyRoomName: varchar("dailyRoomName", { length: 255 }),
  elevenLabsConversationId: varchar("elevenLabsConversationId", { length: 255 }), // ElevenLabs conversation ID
  elevenLabsAgentId: varchar("elevenLabsAgentId", { length: 255 }), // ElevenLabs agent ID used
  transcript: json("transcript"), // Full conversation transcript
  startedAt: timestamp("startedAt"),
  completedAt: timestamp("completedAt"),
  released: mysqlEnum("released", ["yes", "no"]).default("no").notNull(),
  releasedAt: timestamp("releasedAt"),
  releasedBy: int("releasedBy"), // User ID who released it
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Interview = typeof interviews.$inferSelect;
export type InsertInterview = typeof interviews.$inferInsert;

/**
 * Recordings table - stores video recording metadata
 */
export const recordings = mysqlTable("recordings", {
  id: varchar("id", { length: 64 }).primaryKey(),
  interviewId: varchar("interviewId", { length: 64 }).notNull(),
  recordingType: mysqlEnum("recordingType", ["daily", "local", "backup"]).notNull(),
  dailyRecordingId: varchar("dailyRecordingId", { length: 255 }),
  dailyDownloadUrl: text("dailyDownloadUrl"),
  s3Url: text("s3Url"), // Using Manus S3
  s3Key: text("s3Key"), // S3 file key
  duration: int("duration"), // seconds
  fileSize: bigint("fileSize", { mode: "number" }), // bytes
  resolution: varchar("resolution", { length: 32 }), // e.g., "1920x1080"
  format: varchar("format", { length: 32 }), // e.g., "mp4", "webm"
  status: mysqlEnum("status", ["recording", "processing", "ready", "failed"]).default("recording").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  processedAt: timestamp("processedAt"),
});

export type Recording = typeof recordings.$inferSelect;
export type InsertRecording = typeof recordings.$inferInsert;

/**
 * Interview responses - tracks AI conversation
 */
export const interviewResponses = mysqlTable("interviewResponses", {
  id: varchar("id", { length: 64 }).primaryKey(),
  interviewId: varchar("interviewId", { length: 64 }).notNull(),
  questionNumber: int("questionNumber").notNull(),
  questionText: text("questionText").notNull(),
  responseTimestamp: int("responseTimestamp"), // Timestamp in video (seconds)
  followUpQuestions: json("followUpQuestions").$type<string[]>(), // Array of follow-up questions asked
  isFollowUp: mysqlEnum("isFollowUp", ["yes", "no"]).default("no").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type InterviewResponse = typeof interviewResponses.$inferSelect;
export type InsertInterviewResponse = typeof interviewResponses.$inferInsert;

/**
 * Access logs - security and analytics
 */
export const interviewAccessLogs = mysqlTable("interviewAccessLogs", {
  id: varchar("id", { length: 64 }).primaryKey(),
  interviewId: varchar("interviewId", { length: 64 }).notNull(),
  accessedAt: timestamp("accessedAt").defaultNow().notNull(),
  ipAddress: varchar("ipAddress", { length: 45 }),
  userAgent: text("userAgent"),
  action: mysqlEnum("action", ["viewed", "started", "completed"]).notNull(),
});

export type InterviewAccessLog = typeof interviewAccessLogs.$inferSelect;
export type InsertInterviewAccessLog = typeof interviewAccessLogs.$inferInsert;

