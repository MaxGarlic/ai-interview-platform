/**
 * Daily.co API integration helpers
 * Handles room creation, recording start/stop, and webhook processing
 */

const DAILY_API_KEY = process.env.DAILY_API_KEY || '';
const DAILY_API_BASE = 'https://api.daily.co/v1';

export interface DailyRoom {
  id: string;
  name: string;
  url: string;
  privacy: string;
  config: {
    enable_recording?: string;
    enable_recording_ui?: boolean;
  };
}

export interface DailyRecording {
  recording_id?: string; // ID returned when recording starts
  id?: string; // Alternative field name
  room_name?: string;
  start_ts?: number;
  status?: string;
  max_participants?: number;
  duration?: number;
  share_token?: string;
  instance_id?: string;
  layout?: any;
}

/**
 * Create a Daily.co room with recording enabled
 */
export async function createDailyRoom(roomName: string): Promise<DailyRoom> {
  const response = await fetch(`${DAILY_API_BASE}/rooms`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${DAILY_API_KEY}`,
    },
    body: JSON.stringify({
      name: roomName,
      privacy: 'public', // Allow anyone with link to join
      properties: {
        enable_recording: 'cloud',
        enable_screenshare: false,
        enable_chat: false,
        enable_knocking: false,
        start_video_off: false,
        start_audio_off: false,
        max_participants: 2, // Just interviewer (AI) and interviewee
      },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to create Daily room: ${error}`);
  }

  return await response.json();
}

/**
 * Start cloud recording for a room
 */
export async function startRecording(roomName: string): Promise<DailyRecording> {
  const response = await fetch(`${DAILY_API_BASE}/rooms/${roomName}/recordings/start`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${DAILY_API_KEY}`,
    },
    body: JSON.stringify({
      layout: {
        preset: 'default',
      },
      instanceId: `recording-${Date.now()}`,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to start recording: ${error}`);
  }

  const result = await response.json();
  console.log('[Daily.co] Start recording response:', JSON.stringify(result, null, 2));
  return result;
}

/**
 * Stop cloud recording
 */
export async function stopRecording(roomName: string, instanceId?: string): Promise<void> {
  const body = instanceId ? JSON.stringify({ instanceId }) : JSON.stringify({});
  const response = await fetch(`${DAILY_API_BASE}/rooms/${roomName}/recordings/stop`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${DAILY_API_KEY}`,
    },
    body,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to stop recording: ${error}`);
  }
}

/**
 * Get recording info
 */
export async function getRecording(recordingId: string): Promise<DailyRecording> {
  const response = await fetch(`${DAILY_API_BASE}/recordings/${recordingId}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${DAILY_API_KEY}`,
    },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to get recording: ${error}`);
  }

  return await response.json();
}

/**
 * Delete a Daily.co room
 */
export async function deleteDailyRoom(roomName: string): Promise<void> {
  const response = await fetch(`${DAILY_API_BASE}/rooms/${roomName}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${DAILY_API_KEY}`,
    },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to delete room: ${error}`);
  }
}

/**
 * Get download link for recording
 */
export async function getRecordingDownloadLink(recordingId: string): Promise<string> {
  const response = await fetch(`${DAILY_API_BASE}/recordings/${recordingId}/access-link`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${DAILY_API_KEY}`,
    },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to get recording download link: ${error}`);
  }

  const data = await response.json();
  return data.download_link;
}

