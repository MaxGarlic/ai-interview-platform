import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { createDailyRoom, startRecording, stopRecording, getRecording } from "./daily";
import { nanoid } from "nanoid";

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
        return {
          recordingId: recording.id,
          status: recording.status,
        };
      }),
    
    stopRecording: protectedProcedure
      .input(z.object({ recordingId: z.string() }))
      .mutation(async ({ input }) => {
        await stopRecording(input.recordingId);
        return { success: true };
      }),
    
    getRecording: protectedProcedure
      .input(z.object({ recordingId: z.string() }))
      .query(async ({ input }) => {
        const recording = await getRecording(input.recordingId);
        return recording;
      }),
  }),
});

export type AppRouter = typeof appRouter;
