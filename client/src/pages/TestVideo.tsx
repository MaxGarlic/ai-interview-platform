import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Video, StopCircle, Play, Download, CheckCircle2, AlertCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import DailyIframe, { DailyCall } from "@daily-co/daily-js";

/**
 * Test page for Daily.co video recording
 * Milestone 1: Prove Daily.co video recording works perfectly
 */
export default function TestVideo() {
  const [callObject, setCallObject] = useState<DailyCall | null>(null);
  const [roomUrl, setRoomUrl] = useState<string>("");
  const [roomName, setRoomName] = useState<string>("");
  const [recordingId, setRecordingId] = useState<string>("");
  const [isRecording, setIsRecording] = useState(false);
  const [recordingStatus, setRecordingStatus] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [downloadUrl, setDownloadUrl] = useState<string>("");
  
  const videoRef = useRef<HTMLDivElement>(null);

  const createRoom = trpc.daily.createRoom.useMutation();
  const startRecordingMutation = trpc.daily.startRecording.useMutation();
  const stopRecordingMutation = trpc.daily.stopRecording.useMutation();
  const getRecordingQuery = trpc.daily.getRecording.useQuery(
    { recordingId },
    { enabled: !!recordingId, refetchInterval: 3000 }
  );

  // Initialize Daily call when room is created
  useEffect(() => {
    if (roomUrl && videoRef.current && !callObject) {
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

      newCallObject.join({ url: roomUrl }).catch((err) => {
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

  const handleCreateRoom = async () => {
    try {
      setError("");
      const testInterviewId = `test-${Date.now()}`;
      const result = await createRoom.mutateAsync({ interviewId: testInterviewId });
      setRoomUrl(result.roomUrl);
      setRoomName(result.roomName);
    } catch (err: any) {
      setError(err.message || "Failed to create room");
    }
  };

  const handleStartRecording = async () => {
    if (!roomName || !callObject) return;
    
    try {
      setError("");
      
      // Check if we're joined to the call
      const meetingState = callObject.meetingState();
      if (meetingState !== 'joined-meeting') {
        setError("Please wait for the video to load before starting recording");
        return;
      }
      
      const result = await startRecordingMutation.mutateAsync({ roomName });
      setRecordingId(result.recordingId);
      setIsRecording(true);
      setRecordingStatus(result.status);
    } catch (err: any) {
      setError(err.message || "Failed to start recording");
    }
  };

  const handleStopRecording = async () => {
    if (!roomName || !recordingId) return;
    
    try {
      setError("");
      await stopRecordingMutation.mutateAsync({ roomName });
      setIsRecording(false);
      setRecordingStatus("Processing...");
    } catch (err: any) {
      setError(err.message || "Failed to stop recording");
    }
  };

  // Update recording status
  useEffect(() => {
    if (getRecordingQuery.data) {
      setRecordingStatus(getRecordingQuery.data.status);
      
      // If recording is finished, we can get the download link
      if (getRecordingQuery.data.status === "finished") {
        // In production, you'd call an endpoint to get the download link
        // For now, just show that it's ready
        setDownloadUrl("Recording ready for download");
      }
    }
  }, [getRecordingQuery.data]);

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

                <div className="flex gap-2">
                  {!isRecording && !recordingId && (
                    <Button 
                      onClick={handleStartRecording}
                      disabled={startRecordingMutation.isPending}
                      className="flex-1"
                    >
                      {startRecordingMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Starting...
                        </>
                      ) : (
                        <>
                          <Play className="mr-2 h-4 w-4" />
                          Start Recording
                        </>
                      )}
                    </Button>
                  )}

                  {isRecording && (
                    <Button 
                      onClick={handleStopRecording}
                      disabled={stopRecordingMutation.isPending}
                      variant="destructive"
                      className="flex-1"
                    >
                      {stopRecordingMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Stopping...
                        </>
                      ) : (
                        <>
                          <StopCircle className="mr-2 h-4 w-4" />
                          Stop Recording
                        </>
                      )}
                    </Button>
                  )}
                </div>

                {recordingStatus && (
                  <Alert>
                    <CheckCircle2 className="h-4 w-4" />
                    <AlertDescription>
                      Recording Status: <strong>{recordingStatus}</strong>
                      {recordingId && <span className="block text-xs mt-1">ID: {recordingId}</span>}
                    </AlertDescription>
                  </Alert>
                )}

                {downloadUrl && (
                  <Alert>
                    <Download className="h-4 w-4" />
                    <AlertDescription>
                      {downloadUrl}
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {roomUrl && (
          <Card>
            <CardHeader>
              <CardTitle>Video Preview</CardTitle>
              <CardDescription>
                Your camera and microphone feed
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div ref={videoRef} className="w-full" />
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Success Criteria</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full border-2 border-slate-300" />
                Can record 5-minute test video with Daily.co
              </li>
              <li className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full border-2 border-slate-300" />
                Video quality is 1080p
              </li>
              <li className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full border-2 border-slate-300" />
                Recording URL is accessible
              </li>
              <li className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full border-2 border-slate-300" />
                Video plays in browser and VLC
              </li>
              <li className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full border-2 border-slate-300" />
                No black screens or audio-only issues
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

