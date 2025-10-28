/**
 * ElevenLabs Conversational AI Integration
 * Handles AI voice agent for conducting interviews
 */

const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;
const ELEVENLABS_API_BASE = 'https://api.elevenlabs.io/v1';

if (!ELEVENLABS_API_KEY) {
  console.warn('Warning: ELEVENLABS_API_KEY not found in environment variables');
}

/**
 * Create and start a conversational AI agent in a Daily.co room
 */
export async function startConversationalAgent(params: {
  agentId: string;
  dailyRoomUrl: string;
  intervieweeName: string;
  companyName: string;
  industry: string;
}) {
  const { agentId, dailyRoomUrl, intervieweeName, companyName, industry } = params;
  
  console.log('[ElevenLabs] Starting conversational agent:', { agentId, dailyRoomUrl });
  
  try {
    const response = await fetch(`${ELEVENLABS_API_BASE}/convai/conversation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': ELEVENLABS_API_KEY || '',
      },
      body: JSON.stringify({
        agent_id: agentId,
        // Configure the agent to join the Daily.co room
        platform_settings: {
          type: 'daily',
          daily_room_url: dailyRoomUrl,
        },
        // Pass context about the interview
        variables: {
          interviewee_name: intervieweeName,
          company_name: companyName,
          industry: industry,
        },
      }),
    });
    
    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to start agent: ${error}`);
    }
    
    const result = await response.json();
    console.log('[ElevenLabs] Agent started successfully:', result);
    
    return {
      conversationId: result.conversation_id,
      agentId: result.agent_id,
      status: result.status,
    };
  } catch (error: any) {
    console.error('[ElevenLabs] Error starting agent:', error);
    throw error;
  }
}

/**
 * Get conversation transcript and details
 */
export async function getConversation(conversationId: string) {
  console.log('[ElevenLabs] Fetching conversation:', conversationId);
  
  try {
    const response = await fetch(`${ELEVENLABS_API_BASE}/convai/conversations/${conversationId}`, {
      method: 'GET',
      headers: {
        'xi-api-key': ELEVENLABS_API_KEY || '',
      },
    });
    
    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to get conversation: ${error}`);
    }
    
    const result = await response.json();
    console.log('[ElevenLabs] Conversation retrieved:', result);
    
    return result;
  } catch (error: any) {
    console.error('[ElevenLabs] Error getting conversation:', error);
    throw error;
  }
}

/**
 * Get conversation transcript
 */
export async function getTranscript(conversationId: string) {
  console.log('[ElevenLabs] Fetching transcript:', conversationId);
  
  try {
    const conversation = await getConversation(conversationId);
    
    // Extract transcript from conversation
    const transcript = conversation.transcript || conversation.messages || [];
    
    return {
      conversationId,
      transcript,
      duration: conversation.duration,
      status: conversation.status,
    };
  } catch (error: any) {
    console.error('[ElevenLabs] Error getting transcript:', error);
    throw error;
  }
}

/**
 * End a conversation
 */
export async function endConversation(conversationId: string) {
  console.log('[ElevenLabs] Ending conversation:', conversationId);
  
  try {
    const response = await fetch(`${ELEVENLABS_API_BASE}/convai/conversations/${conversationId}/end`, {
      method: 'POST',
      headers: {
        'xi-api-key': ELEVENLABS_API_KEY || '',
      },
    });
    
    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to end conversation: ${error}`);
    }
    
    const result = await response.json();
    console.log('[ElevenLabs] Conversation ended:', result);
    
    return result;
  } catch (error: any) {
    console.error('[ElevenLabs] Error ending conversation:', error);
    throw error;
  }
}

