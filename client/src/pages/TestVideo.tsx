import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Video, StopCircle, Play, AlertCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import DailyIframe, { DailyCall } from "@daily-co/daily-js";

/**
 * Test page for Daily.co video recording
 * Milestone 1: Prove Daily.co video recording works perfectly
 */
export default function TestVideo() {
  // State management
  const [callObject, setCallObject] = useState<DailyCall | null>(null);
  const [roomUrl, setRoomUrl] = useState<string>("");
  const [roomName, setRoomName] = useState<string>("");
  const [recordingId, setRecordingId] = useState<string>("");
  const [recordingState, setRecordingState] = useState<"idle" | "recording" | "stopping" | "stopped">("idle");
  const [error, setError] = useState<string>("");
  
  const videoRef = useRef<HTMLDivElement>(null);

  // tRPC mutations and queries
  const createRoom = trpc.daily.createRoom.useMutation();
  const startRecordingMutation = trpc.daily.startRecording.useMutation();
  const stopRecordingMutation = trpc.daily.stopRecording.useMutation();

  // Initialize Daily call when room is created
  useEffect(() => {
    if (roomUrl && videoRef.current && !callObject) {
      console.log('Initializing Daily.co iframe...');
      const newCallObject = DailyIframe.createFrame(videoRef.current, {
        iframeStyle: {
          width: "100%",
          height: "500px",
          border: "0",
          borderRadius: "8px",
        },
        showLeaveButton: false,
        showFullscreenButton: true,
      });

      // Listen for recording-started event to capture recording ID
      newCallObject.on('recording-started', (event: any) => {
        console.log('=== RECORDING-STARTED EVENT ===');
        console.log('Event:', event);
        if (event.recordingId) {
          console.log('Captured recording ID:', event.recordingId);
          setRecordingId(event.recordingId);
        }
      });

      // Listen for recording-stopped event
      newCallObject.on('recording-stopped', (event: any) => {
        console.log('=== RECORDING-STOPPED EVENT ===');
        console.log('Event:', event);
        setRecordingState('stopped');
      });

      newCallObject.join({ url: roomUrl }).catch((err) => {
        console.error('Failed to join room:', err);
        setError(`Failed to join room: ${err.message}`);
      });

      setCallObject(newCallObject);
    }

    return () => {
      if (callObject) {
        callObject.destroy();
      }
    };
  }, [roomUrl]);

  // Create room handler
  const handleCreateRoom = async () => {
    try {
      setError("");
      console.log('Creating room...');
      const testInterviewId = `test-${Date.now()}`;
      const result = await createRoom.mutateAsync({ interviewId: testInterviewId });
      console.log('Room created:', result);
      setRoomUrl(result.roomUrl);
      setRoomName(result.roomName);
    } catch (err: any) {
      console.error('Create room error:', err);
      setError(err.message || "Failed to create room");
    }
  };

  // Start recording handler
  const handleStartRecording = async () => {
    console.log('=== START RECORDING CLICKED ===');
    console.log('State:', { roomName, callObject: !!callObject, recordingState });
    
    if (!roomName || !callObject) {
      console.error('Missing roomName or callObject');
      setError('Room not ready');
      return;
    }
    
    try {
      setError("");
      
      // Check if we're joined to the call
      const meetingState = callObject.meetingState();
      console.log('Meeting state:', meetingState);
      
      if (meetingState !== 'joined-meeting') {
        setError("Please wait for the video to load before starting recording");
        return;
      }
      
      console.log('Calling startRecording API...');
      const result = await startRecordingMutation.mutateAsync({ roomName });
      console.log('=== RECORDING API RESPONSE ===');
      console.log('Full result:', JSON.stringify(result, null, 2));
      console.log('Note: Recording ID will be captured from recording-started event');
      console.log('============================');
      
      // Don't set recordingId here - it will be set by the recording-started event listener
      setRecordingState("recording");
    } catch (err: any) {
      console.error('Start recording error:', err);
      setError(err.message || "Failed to start recording");
    }
  };

  // Stop recording handler - REBUILT FROM SCRATCH
  const handleStopRecording = async () => {
    console.log('=== STOP RECORDING CLICKED ===');
    console.log('State:', { roomName, recordingId, recordingState });
    
    if (!roomName) {
      console.error('No room name');
      setError('No room name available');
      return;
    }
    
    if (!recordingId) {
      console.error('No recording ID');
      setError('No recording ID available');
      return;
    }
    
    try {
      setError("");
      setRecordingState("stopping");
      
      console.log('Calling stopRecording API...');
      await stopRecordingMutation.mutateAsync({ roomName });
      console.log('Stop recording successful');
      
      setRecordingState("stopped");
      
      // Note: Recording info will be checked manually via console
      console.log('Recording stopped. Recording ID:', recordingId);
      console.log('To check recording status, use the Daily.co dashboard or wait for webhook');
    } catch (err: any) {
      console.error('Stop recording error:', err);
      setError(err.message || "Failed to stop recording");
      setRecordingState("recording"); // Revert state on error
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-slate-900">Daily.co Video Recording Test</h1>
          <p className="text-slate-600">Milestone 1: Prove video recording works perfectly</p>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Test Controls</CardTitle>
            <CardDescription>
              Create a room, start recording, and verify video quality
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Create Room Button */}
            {!roomUrl && (
              <Button 
                onClick={handleCreateRoom} 
                disabled={createRoom.isPending}
                size="lg"
                className="w-full"
              >
                {createRoom.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating Room...
                  </>
                ) : (
                  <>
                    <Video className="mr-2 h-4 w-4" />
                    Create Test Room
                  </>
                )}
              </Button>
            )}

            {/* Room Info and Recording Controls */}
            {roomUrl && (
              <div className="space-y-4">
                <div className="bg-slate-100 p-4 rounded-lg">
                  <p className="text-sm font-medium text-slate-700">Room URL:</p>
                  <p className="text-xs text-slate-600 break-all">{roomUrl}</p>
                </div>
                
                <Alert>
                  <AlertDescription>
                    <strong>Tip:</strong> Wait for your video to appear below, then click "Start Recording". 
                    Recording requires at least one participant in the call.
                  </AlertDescription>
                </Alert>

                {/* Recording Control Buttons */}
                <div className="space-y-2">
                  {/* Start Recording Button */}
                  {recordingState === "idle" && (
                    <Button 
                      onClick={handleStartRecording}
                      disabled={startRecordingMutation.isPending}
                      className="w-full"
                      size="lg"
                    >
                      {startRecordingMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Starting Recording...
                        </>
                      ) : (
                        <>
                          <Play className="mr-2 h-4 w-4" />
                          Start Recording
                        </>
                      )}
                    </Button>
                  )}

                  {/* Stop Recording Button */}
                  {(recordingState === "recording" || recordingState === "stopping") && (
                    <Button 
                      onClick={handleStopRecording}
                      disabled={recordingState === "stopping"}
                      variant="destructive"
                      className="w-full"
                      size="lg"
                    >
                      {recordingState === "stopping" ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Stopping Recording...
                        </>
                      ) : (
                        <>
                          <StopCircle className="mr-2 h-4 w-4" />
                          Stop Recording
                        </>
                      )}
                    </Button>
                  )}

                  {/* Recording Status */}
                  {recordingId && (
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <div className={`w-2 h-2 rounded-full ${recordingState === "recording" ? "bg-red-500 animate-pulse" : "bg-gray-400"}`} />
                      <span>
                        Recording ID: {recordingId.substring(0, 8)}... 
                        {recordingState === "recording" && " (Active)"}
                        {recordingState === "stopped" && " (Stopped)"}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Video Preview */}
        <Card>
          <CardHeader>
            <CardTitle>Video Preview</CardTitle>
            <CardDescription>Your camera and microphone feed</CardDescription>
          </CardHeader>
          <CardContent>
            <div ref={videoRef} className="w-full" />
          </CardContent>
        </Card>

        {/* Recording Info */}
        {recordingState === "stopped" && recordingId && (
          <Card>
            <CardHeader>
              <CardTitle>Recording Information</CardTitle>
              <CardDescription>Your recording has been stopped</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <p className="text-sm font-medium">Recording ID:</p>
                <code className="block p-2 bg-slate-100 rounded text-xs break-all">
                  {recordingId}
                </code>
              </div>
              <Alert>
                <AlertDescription>
                  <strong>Next Steps:</strong>
                  <ol className="list-decimal list-inside mt-2 space-y-1 text-sm">
                    <li>Daily.co is processing your recording</li>
                    <li>Check the console for recording status logs</li>
                    <li>Visit your Daily.co dashboard to view/download the recording</li>
                    <li>Recording will be available in a few minutes</li>
                  </ol>
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        )}

        {/* Success Criteria */}
        <Card>
          <CardHeader>
            <CardTitle>Success Criteria</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center gap-2">
              <input type="checkbox" disabled />
              <span className="text-sm">Can record 5-minute test video with Daily.co</span>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" disabled />
              <span className="text-sm">Video quality is 1080p</span>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" disabled />
              <span className="text-sm">Recording URL is accessible</span>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" disabled />
              <span className="text-sm">Video plays in browser and VLC</span>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" disabled />
              <span className="text-sm">No black screens or audio-only issues</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

