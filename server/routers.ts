import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { createDailyRoom, startRecording, stopRecording, getRecording } from "./daily";
import { startConversationalAgent, getConversation, getTranscript, endConversation } from "./elevenlabs";
import { nanoid } from "nanoid";
import * as db from "./db";

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Daily.co integration for video recording
  daily: router({
    createRoom: protectedProcedure
      .input(z.object({ interviewId: z.string() }))
      .mutation(async ({ input }) => {
        const roomName = `interview-${input.interviewId}-${nanoid(8)}`;
        const room = await createDailyRoom(roomName);
        return {
          roomUrl: room.url,
          roomName: room.name,
        };
      }),
    
    startRecording: protectedProcedure
      .input(z.object({ roomName: z.string() }))
      .mutation(async ({ input }) => {
        const recording = await startRecording(input.roomName);
        // Daily.co returns recording_id (not id) when starting a recording
        const recordingId = recording.recording_id || recording.id || '';
        console.log('[tRPC] Start recording result:', { recordingId, fullResponse: recording });
        return {
          recordingId,
          status: recording.status || 'started',
        };
      }),
    
    stopRecording: protectedProcedure
      .input(z.object({ roomName: z.string() }))
      .mutation(async ({ input }) => {
        await stopRecording(input.roomName);
        return { success: true };
      }),
    
    getRecording: protectedProcedure
      .input(z.object({ recordingId: z.string() }))
      .query(async ({ input }) => {
        const recording = await getRecording(input.recordingId);
        return recording;
      }),
    
    fetchRecordingUrl: protectedProcedure
      .input(z.object({ recordingId: z.string() }))
      .mutation(async ({ input }) => {
        try {
          const recording = await getRecording(input.recordingId);
          // Daily.co provides download_link in the recording object
          const downloadUrl = (recording as any).download_link || null;
          
          // Update database with download URL if available
          if (downloadUrl) {
            await db.updateRecordingUrl(input.recordingId, downloadUrl);
          }
          
          return { 
            success: true, 
            downloadUrl,
            status: recording.status 
          };
        } catch (error: any) {
          console.error('Failed to fetch recording URL:', error);
          return { success: false, error: error.message };
        }
      }),
  }),

  // ElevenLabs Conversational AI
  elevenlabs: router({
    startAgent: protectedProcedure
      .input(z.object({
        agentId: z.string(),
        dailyRoomUrl: z.string(),
        interviewId: z.string(),
      }))
      .mutation(async ({ input }) => {
        // Get interview details
        const interview = await db.getInterviewById(input.interviewId);
        if (!interview) {
          throw new Error('Interview not found');
        }
        
        // Start the conversational agent
        const result = await startConversationalAgent({
          agentId: input.agentId,
          dailyRoomUrl: input.dailyRoomUrl,
          intervieweeName: interview.intervieweeName,
          companyName: interview.companyName,
          industry: interview.industry,
        });
        
        // Update interview with conversation ID
        await db.updateInterview(input.interviewId, {
          elevenLabsConversationId: result.conversationId,
          elevenLabsAgentId: input.agentId,
        });
        
        return result;
      }),
    
    getConversation: protectedProcedure
      .input(z.object({ conversationId: z.string() }))
      .query(async ({ input }) => {
        return await getConversation(input.conversationId);
      }),
    
    getTranscript: protectedProcedure
      .input(z.object({ conversationId: z.string() }))
      .query(async ({ input }) => {
        return await getTranscript(input.conversationId);
      }),
    
    endConversation: protectedProcedure
      .input(z.object({ conversationId: z.string() }))
      .mutation(async ({ input }) => {
        return await endConversation(input.conversationId);
      }),
  }),

  // Interview management
  interview: router({
    create: protectedProcedure
      .input(z.object({
        intervieweeName: z.string(),
        intervieweeEmail: z.string().email().optional(),
        intervieweePhone: z.string().optional(),
        intervieweeDescription: z.string().optional(),
        internalContact: z.string().optional(),
        internalContactEmail: z.string().email().optional(),
        companyName: z.string(),
        businessType: z.enum(['b2b', 'b2c']),
        industry: z.string(),
        interviewType: z.enum(['initial', 'deep-dive']).default('initial'),
        audioOnly: z.enum(['yes', 'no']).default('no'),
        goals: z.array(z.string()).optional(),
        customQuestions: z.array(z.object({
          id: z.string(),
          text: z.string(),
          order: z.number(),
        })).optional(),
        allowVideoDisable: z.enum(['yes', 'no']).default('no'),
        requireNameConfirmation: z.enum(['yes', 'no']).default('no'),
        expectedDuration: z.number().default(30),
        expirationDate: z.date().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const interviewId = nanoid(16);
        const uniqueLink = nanoid(12);
        
        const interview = await db.createInterview({
          id: interviewId,
          createdBy: ctx.user.id,
          uniqueLink,
          status: 'scheduled',
          ...input,
        });
        
        return {
          id: interview.id,
          uniqueLink: interview.uniqueLink,
        };
      }),
    
    quickCreate: protectedProcedure
      .input(z.object({
        intervieweeName: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { nanoid } = await import('nanoid');
        const interviewId = nanoid(16);
        const uniqueLink = nanoid(16);
        
        const interview = await db.createInterview({
          id: interviewId,
          createdBy: ctx.user.id,
          intervieweeName: input.intervieweeName,
          intervieweeEmail: "",
          companyName: "TBD",
          businessType: "b2c",
          industry: "other",
          goals: [],
          customQuestions: [],
          allowVideoDisable: "yes",
          requireNameConfirmation: "no",
          interviewType: "initial",
          audioOnly: "no",
          uniqueLink: uniqueLink,
        });
        
        return {
          id: interview.id,
          uniqueLink: interview.uniqueLink,
        };
      }),
    
    list: protectedProcedure
      .query(async ({ ctx }) => {
        return await db.getInterviewsByUser(ctx.user.id);
      }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input }) => {
        return await db.getInterviewById(input.id);
      }),
    
    getByLink: publicProcedure
      .input(z.object({ uniqueLink: z.string() }))
      .query(async ({ input }) => {
        return await db.getInterviewByLink(input.uniqueLink);
      }),
    
    updateStatus: protectedProcedure
      .input(z.object({
        id: z.string(),
        status: z.enum([
          'designed',
          'sent',
          'scheduled',
          'started',
          'in_progress',
          'following_up',
          'short_interview',
          'request_long_interview',
          'long_interview',
          'completed',
          'send_to_tacklebox',
          'sent_to_tacklebox',
          'expired',
          'failed'
        ]),
      }))
      .mutation(async ({ input }) => {
        await db.updateInterviewStatus(input.id, input.status);
        return { success: true };
      }),
    
    releaseInterview: protectedProcedure
      .input(z.object({
        id: z.string(),
        released: z.enum(['yes', 'no']),
      }))
      .mutation(async ({ input, ctx }) => {
        await db.releaseInterview(input.id, input.released, ctx.user.id);
        return { success: true };
      }),
    
    updateRecordingInfo: protectedProcedure
      .input(z.object({
        interviewId: z.string(),
        recordingId: z.string(),
        recordingUrl: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.updateInterviewRecordingInfo(input.interviewId, input.recordingId, input.recordingUrl);
        return { success: true };
      }),
    
    getRecordings: protectedProcedure
      .input(z.object({ interviewId: z.string() }))
      .query(async ({ input }) => {
        return await db.getRecordingsByInterviewId(input.interviewId);
      }),
  }),

  // Super Admin - Business Management
  superAdmin: router({
    // Create a new business
    createBusiness: protectedProcedure
      .input(z.object({
        name: z.string(),
        ownerEmail: z.string().email(),
        category: z.enum([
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
        ]),
      }))
      .mutation(async ({ ctx, input }) => {
        // Check if user is super admin
        if (ctx.user.role !== 'super_admin') {
          throw new Error('Unauthorized: Super admin access required');
        }
        
        const business = await db.createBusiness({
          ...input,
          status: 'pending',
          invitationSent: 'no',
          invitationAccepted: 'no',
        });
        
        return business;
      }),
    
    // List all businesses
    listBusinesses: protectedProcedure
      .query(async ({ ctx }) => {
        if (ctx.user.role !== 'super_admin') {
          throw new Error('Unauthorized: Super admin access required');
        }
        
        return await db.getAllBusinesses();
      }),
    
    // Get business by ID
    getBusinessById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== 'super_admin') {
          throw new Error('Unauthorized: Super admin access required');
        }
        
        return await db.getBusinessById(input.id);
      }),
    
    // Update business
    updateBusiness: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        ownerEmail: z.string().email().optional(),
        category: z.enum([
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
        ]).optional(),
        status: z.enum(['active', 'inactive', 'pending']).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== 'super_admin') {
          throw new Error('Unauthorized: Super admin access required');
        }
        
        const { id, ...updates } = input;
        return await db.updateBusiness(id, updates);
      }),
    
    // Get interviews for a business
    getBusinessInterviews: protectedProcedure
      .input(z.object({ businessId: z.number() }))
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== 'super_admin') {
          throw new Error('Unauthorized: Super admin access required');
        }
        
        return await db.getInterviewsByBusiness(input.businessId);
      }),
  }),
});

export type AppRouter = typeof appRouter;
