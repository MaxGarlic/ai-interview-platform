import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, businesses, InsertBusiness, interviews, recordings, interviewResponses, interviewAccessLogs, InsertInterview, InsertRecording, InsertInterviewResponse, InsertInterviewAccessLog } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Interview helpers
export async function createInterview(interview: InsertInterview) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(interviews).values(interview);
  return interview;
}

export async function getInterviewById(id: string) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(interviews).where(eq(interviews.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getInterviewByLink(uniqueLink: string) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(interviews).where(eq(interviews.uniqueLink, uniqueLink)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getInterviewsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(interviews).where(eq(interviews.createdBy, userId)).orderBy(desc(interviews.createdAt));
}

export async function updateInterviewStatus(id: string, status: "designed" | "sent" | "scheduled" | "started" | "in_progress" | "following_up" | "short_interview" | "request_long_interview" | "long_interview" | "completed" | "send_to_tacklebox" | "sent_to_tacklebox" | "expired" | "failed") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(interviews).set({ status }).where(eq(interviews.id, id));
}

export async function updateInterview(id: string, data: Partial<InsertInterview>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(interviews).set(data).where(eq(interviews.id, id));
}

export async function releaseInterview(id: string, released: "yes" | "no", userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const updateData: any = { released };
  if (released === "yes") {
    updateData.releasedAt = new Date();
    updateData.releasedBy = userId;
  } else {
    updateData.releasedAt = null;
    updateData.releasedBy = null;
  }
  
  await db.update(interviews).set(updateData).where(eq(interviews.id, id));
}

export async function updateInterviewDailyRoom(id: string, roomUrl: string, roomName: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(interviews).set({ dailyRoomUrl: roomUrl, dailyRoomName: roomName }).where(eq(interviews.id, id));
}

export async function updateInterviewRecordingInfo(interviewId: string, recordingId: string, recordingUrl?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Create recording record
  await db.insert(recordings).values({
    id: recordingId,
    interviewId: interviewId,
    recordingType: 'daily',
    dailyRecordingId: recordingId,
    dailyDownloadUrl: recordingUrl || null,
    status: recordingUrl ? 'ready' : 'processing',
  });
}

// Recording helpers
export async function getRecordingsByInterviewId(interviewId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.select().from(recordings).where(eq(recordings.interviewId, interviewId));
}

export async function createRecording(recording: InsertRecording) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(recordings).values(recording);
  return recording;
}

export async function updateRecordingUrl(recordingId: string, downloadUrl: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(recordings)
    .set({ dailyDownloadUrl: downloadUrl, status: 'ready', processedAt: new Date() })
    .where(eq(recordings.dailyRecordingId, recordingId));
}

export async function updateRecordingStatus(id: string, status: "recording" | "processing" | "ready" | "failed") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(recordings).set({ status }).where(eq(recordings.id, id));
}

// Access log helpers
export async function createAccessLog(log: InsertInterviewAccessLog) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(interviewAccessLogs).values(log);
}

export async function getAccessLogsByInterviewId(interviewId: string) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(interviewAccessLogs).where(eq(interviewAccessLogs.interviewId, interviewId));
}




// ============================================================================
// Business Management Functions
// ============================================================================

export async function createBusiness(business: InsertBusiness) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const [result] = await db.insert(businesses).values(business);
  return await getBusinessById(Number(result.insertId));
}

export async function getAllBusinesses() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(businesses);
}

export async function getBusinessById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(businesses).where(eq(businesses.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getBusinessByOwnerEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(businesses).where(eq(businesses.ownerEmail, email)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateBusiness(id: number, updates: Partial<InsertBusiness>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(businesses).set(updates).where(eq(businesses.id, id));
  return await getBusinessById(id);
}

export async function getInterviewsByBusiness(businessId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(interviews).where(eq(interviews.businessId, businessId));
}

