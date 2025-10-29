import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Video, Mic, MicOff, VideoOff, Loader2, AlertCircle, CheckCircle2, Camera } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useRoute } from "wouter";

export default function InterviewLanding() {
  const [, params] = useRoute("/interview/:linkId");
  const linkId = params?.linkId || "";
  
  const [step, setStep] = useState<'loading' | 'welcome' | 'name-confirm' | 'setup' | 'countdown' | 'interview' | 'error' | 'completed'>('loading');
  const [confirmedName, setConfirmedName] = useState("");
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [countdown, setCountdown] = useState(3);
  const [error, setError] = useState("");
  const [devices, setDevices] = useState<{ cameras: MediaDeviceInfo[]; microphones: MediaDeviceInfo[] }>({
    cameras: [],
    microphones: [],
  });
  const [selectedCamera, setSelectedCamera] = useState<string>("");
  const [selectedMicrophone, setSelectedMicrophone] = useState<string>("");
  const [dailyRoomUrl, setDailyRoomUrl] = useState<string | null>(null);
  const [recordingId, setRecordingId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const callObjectRef = useRef<any>(null);
  const recordingIdRef = useRef<string | null>(null);
  
  const createRoomMutation = trpc.daily.createRoom.useMutation();
  const updateStatusMutation = trpc.interview.updateStatus.useMutation();
  const startRecordingMutation = trpc.daily.startRecording.useMutation();
  const stopRecordingMutation = trpc.daily.stopRecording.useMutation();
  const updateRecordingInfoMutation = trpc.interview.updateRecordingInfo.useMutation();
  const startAgentMutation = trpc.elevenlabs.startAgent.useMutation();
  
  const interviewQuery = trpc.interview.getByLink.useQuery(
    { uniqueLink: linkId },
    { enabled: !!linkId }
  );

  const interview = interviewQuery.data;
  
  const getRecordingsQuery = trpc.interview.getRecordings.useQuery(
    { interviewId: interview?.id || '' },
    { enabled: !!interview?.id && step === 'completed', refetchInterval: 5000 }
  );
  
  const fetchRecordingUrlMutation = trpc.daily.fetchRecordingUrl.useMutation();
  
  // Fetch recording URL from Daily.co when recording is in processing state
  useEffect(() => {
    const recordings = getRecordingsQuery.data || [];
    const recording = recordings[0];
    
    if (recording && recording.status === 'processing' && recording.dailyRecordingId) {
      // Try to fetch the recording URL
      fetchRecordingUrlMutation.mutate({ recordingId: recording.dailyRecordingId });
    }
  }, [getRecordingsQuery.data]);

  // Load interview data
  useEffect(() => {
    if (interviewQuery.isLoading) {
      setStep('loading');
    } else if (interviewQuery.error) {
      setStep('error');
      setError("Interview not found or has expired");
    } else if (interview) {
      if (interview.status === 'completed') {
        setStep('completed');
      } else if (interview.status === 'expired') {
        setStep('error');
        setError("This interview link has expired");
      } else {
        setStep('welcome');
        setConfirmedName(interview.intervieweeName);
      }
    }
  }, [interviewQuery.isLoading, interviewQuery.error, interview]);

  // Request media permissions and enumerate devices
  const requestPermissions = async () => {
    try {
      // Check if mediaDevices is supported
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError('Your browser does not support camera/microphone access. Please use a modern browser like Chrome, Firefox, or Safari.');
        setStep('error');
        return;
      }

      // First, enumerate devices to check what's available
      const deviceList = await navigator.mediaDevices.enumerateDevices();
      const cameras = deviceList.filter(d => d.kind === 'videoinput');
      const microphones = deviceList.filter(d => d.kind === 'audioinput');
      
      console.log('Available devices:', { cameras: cameras.length, microphones: microphones.length });
      
      // Determine what to request based on interview settings and available devices
      const isAudioOnly = interview?.audioOnly === 'yes';
      const hasCamera = cameras.length > 0;
      const hasMicrophone = microphones.length > 0;
      
      if (!hasMicrophone) {
        setError('No microphone detected. Please connect a microphone to participate in this interview.');
        setStep('error');
        return;
      }
      
      // Request appropriate permissions
      const constraints: MediaStreamConstraints = {
        audio: true,
        video: !isAudioOnly && hasCamera,
      };
      
      console.log('Requesting permissions with constraints:', constraints);
      
      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);
      
      setDevices({ cameras, microphones });
      
      if (cameras.length > 0) setSelectedCamera(cameras[0].deviceId);
      if (microphones.length > 0) setSelectedMicrophone(microphones[0].deviceId);
      
      // If no camera but video was requested, disable video
      if (!hasCamera) {
        setVideoEnabled(false);
      }
      
      setStep('setup');
    } catch (err: any) {
      console.error('Permission error:', err);
      let errorMessage = 'Camera/microphone access denied';
      
      if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        errorMessage = 'No camera or microphone found. Please connect a device and try again.';
      } else if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errorMessage = 'Camera/microphone access denied. Please allow access in your browser settings and refresh the page.';
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        errorMessage = 'Camera/microphone is already in use by another application. Please close other apps and try again.';
      } else {
        errorMessage = `Unable to access camera/microphone: ${err.message}`;
      }
      
      setError(errorMessage);
      setStep('error');
    }
  };

  // Update video element when stream changes
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  // Handle device switching
  const switchDevice = async (type: 'video' | 'audio', deviceId: string) => {
    if (!stream) return;
    
    try {
      const constraints: MediaStreamConstraints = {
        video: type === 'video' ? { deviceId: { exact: deviceId } } : videoEnabled,
        audio: type === 'audio' ? { deviceId: { exact: deviceId } } : audioEnabled,
      };
      
      const newStream = await navigator.mediaDevices.getUserMedia(constraints);
      
      // Stop old tracks
      stream.getTracks().forEach(track => track.stop());
      
      setStream(newStream);
      
      if (type === 'video') setSelectedCamera(deviceId);
      if (type === 'audio') setSelectedMicrophone(deviceId);
    } catch (err: any) {
      setError(`Failed to switch device: ${err.message}`);
    }
  };

  // Toggle video/audio
  const toggleVideo = () => {
    if (stream) {
      stream.getVideoTracks().forEach(track => {
        track.enabled = !track.enabled;
      });
      setVideoEnabled(!videoEnabled);
    }
  };

  const toggleAudio = () => {
    if (stream) {
      stream.getAudioTracks().forEach(track => {
        track.enabled = !track.enabled;
      });
      setAudioEnabled(!audioEnabled);
    }
  };

  // Start countdown
  const startCountdown = () => {
    setStep('countdown');
    setCountdown(3);
    
    const interval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          startInterview();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Start interview with Daily.co
  const startInterview = async () => {
    try {
      console.log("=== STARTING INTERVIEW ===");
      console.log("Step 1: Setting step to 'interview'");
      setStep('interview');
      
      // Give React time to render the interview UI
      await new Promise(resolve => setTimeout(resolve, 100));
      
      console.log("Step 2: Creating Daily.co room");
      let roomUrl: string;
      let roomName: string;
      try {
        const roomData = await createRoomMutation.mutateAsync({ interviewId: interview?.id || '' });
        roomUrl = roomData.roomUrl;
        roomName = roomData.roomName;
        console.log("✓ Room created:", roomUrl);
        setDailyRoomUrl(roomUrl);
      } catch (error: any) {
        console.error("✗ Failed to create room:", error);
        throw new Error(`Failed to create video room: ${error.message}`);
      }
      
      console.log("Step 3: Updating interview status to in_progress");
      if (interview?.id) {
        try {
          await updateStatusMutation.mutateAsync({
            id: interview.id,
            status: 'in_progress',
          });
          console.log("✓ Status updated to in_progress");
        } catch (error: any) {
          console.error("✗ Failed to update status (continuing anyway):", error);
        }
      }
      
      console.log("Step 4: Initializing Daily.co iframe");
      let callObject: any;
      try {
        const DailyIframe = (await import('@daily-co/daily-js')).default;
        callObject = DailyIframe.createFrame({
          showLeaveButton: true,
          showFullscreenButton: true,
          showLocalVideo: true,
          showParticipantsBar: true,
          iframeStyle: {
            position: 'fixed',
            top: '0',
            left: '0',
            width: '100%',
            height: '100%',
            border: '0',
            zIndex: '1000',
          },
        });
        console.log("✓ Daily.co iframe created");
      } catch (error: any) {
        console.error("✗ Failed to create Daily.co iframe:", error);
        throw new Error(`Failed to initialize video interface: ${error.message}`);
      }
      
      callObjectRef.current = callObject;
      
      console.log("Step 5: Joining Daily.co room");
      try {
        await callObject.join({ 
          url: roomUrl,
          audioSource: true,
          videoSource: true,
        });
        console.log("✓ Joined room successfully");
      } catch (error: any) {
        console.error("✗ Failed to join room:", error);
        throw new Error(`Failed to join video room: ${error.message}`);
      }
      
      const participants = callObject.participants();
      console.log('Participants in room:', participants);
      
      // Listen for recording events
      callObject.on('recording-started', (event: any) => {
        console.log('Recording started event:', event);
        if (event.recordingId) {
          setRecordingId(event.recordingId);
          recordingIdRef.current = event.recordingId;
          console.log('Recording ID from event saved to ref:', event.recordingId);
        }
        setIsRecording(true);
      });
      
      callObject.on('recording-stopped', (event: any) => {
        console.log('Recording stopped:', event);
        setIsRecording(false);
      });
      
      // Listen for user leaving the call
      callObject.on('left-meeting', async (event: any) => {
        console.log('User left meeting:', event);
        console.log('Current recording ID:', recordingId);
        console.log('Is recording:', isRecording);
        
        try {
          // Stop recording if still recording
          if (isRecording && roomName) {
            console.log('Stopping recording for room:', roomName);
            await stopRecordingMutation.mutateAsync({ roomName });
          }
          
          // Save recording info to database (use ref to avoid closure issues)
          const currentRecordingId = recordingIdRef.current;
          if (interview?.id && currentRecordingId) {
            console.log('Saving recording to database:', { interviewId: interview.id, recordingId: currentRecordingId });
            await updateRecordingInfoMutation.mutateAsync({
              interviewId: interview.id,
              recordingId: currentRecordingId,
            });
            console.log('Recording saved successfully');
          } else {
            console.warn('Cannot save recording - missing interview ID or recording ID:', { interviewId: interview?.id, recordingId: currentRecordingId });
          }
          
          // Update interview status to completed
          if (interview?.id) {
            console.log('Updating interview status to completed');
            await updateStatusMutation.mutateAsync({
              id: interview.id,
              status: 'completed',
            });
          }
          
          // Destroy the call object
          callObject.destroy();
          
          // Show completion message
          setStep('completed');
          
        } catch (err: any) {
          console.error('Error completing interview:', err);
        }
      });
      
      // Wait for participant to be fully connected before starting recording
      console.log('Waiting for participant to be fully connected...');
      await new Promise((resolve) => {
        let attempts = 0;
        const maxAttempts = 10; // Max 5 seconds (10 * 500ms)
        
        const checkParticipant = () => {
          attempts++;
          const participants = callObject.participants();
          const localParticipant = participants.local;
          
          console.log('Checking participant status (attempt', attempts, '):', {
            hasVideo: localParticipant?.video,
            hasAudio: localParticipant?.audio,
          });
          
          // Check if local participant has media tracks
          if (localParticipant && (localParticipant.video || localParticipant.audio)) {
            console.log('Participant media ready!');
            resolve(true);
          } else if (attempts >= maxAttempts) {
            console.warn('Timeout waiting for participant media, starting recording anyway');
            resolve(true);
          } else {
            // Retry after 500ms
            setTimeout(checkParticipant, 500);
          }
        };
        
        // Start checking after a small delay
        setTimeout(checkParticipant, 1000);
      });
      
      // Start recording (non-blocking - interview continues even if this fails)
      console.log("Step 6: Starting recording");
      try {
        const recordingResult = await startRecordingMutation.mutateAsync({ roomName });
        console.log("✓ Recording started:", recordingResult);
        
        // Save the recording ID from the API response
        if (recordingResult?.recordingId) {
          setRecordingId(recordingResult.recordingId);
          recordingIdRef.current = recordingResult.recordingId;
          setIsRecording(true);
          console.log("✓ Recording ID saved:", recordingResult.recordingId);
        }
      } catch (error: any) {
        console.error("✗ Failed to start recording (continuing interview anyway):", error);
        // Don't throw - allow interview to continue without recording
      }
      
      // Start ElevenLabs AI agent (non-blocking)
      console.log("Step 7: Starting ElevenLabs AI agent");
      const agentId = localStorage.getItem('elevenLabsAgentId');
      if (agentId && interview?.id) {
        try {
          const agentResult = await startAgentMutation.mutateAsync({
            agentId,
            dailyRoomUrl: roomUrl,
            interviewId: interview.id,
          });
          console.log("✓ Agent started:", agentResult);
        } catch (agentError: any) {
          console.error("✗ Failed to start agent (continuing anyway):", agentError);
        }
      } else {
        console.log("→ No agent ID configured, skipping agent start");
      }
      
      console.log("=== INTERVIEW STARTED SUCCESSFULLY ===");
      console.log("UI should now show: Daily.co iframe + End Interview button + Recording indicator");
      
    } catch (err: any) {
      console.error("Failed to start interview:", err);
      setError(`Failed to start interview: ${err.message}`);
      setStep('error');
    }
  };

  if (step === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-indigo-600 mx-auto mb-4" />
          <p className="text-slate-600">Loading interview...</p>
        </div>
      </div>
    );
  }

  if (step === 'completed') {
    const recordings = getRecordingsQuery.data || [];
    const recording = recordings[0];
    const hasRecording = recording && recording.dailyDownloadUrl;
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-8">
        <Card className="max-w-2xl w-full">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
            <CardTitle className="text-2xl">Interview Completed!</CardTitle>
            <CardDescription className="text-base mt-2">
              Thank you for your time, {interview?.intervieweeName}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-sm text-green-800 text-center">
                Your interview has been successfully recorded and submitted.
              </p>
            </div>
            
            {/* Recording Player */}
            {hasRecording ? (
              <div className="space-y-3">
                <h3 className="font-semibold text-slate-900 text-center">Your Recording</h3>
                <div className="bg-slate-900 rounded-lg overflow-hidden">
                  <video 
                    controls 
                    className="w-full"
                    src={recording.dailyDownloadUrl || ''}
                  >
                    Your browser does not support the video tag.
                  </video>
                </div>
                <div className="flex justify-center">
                  <a 
                    href={recording.dailyDownloadUrl || ''} 
                    download={`interview-${interview?.intervieweeName}-${new Date().toISOString()}.mp4`}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    <Video className="h-4 w-4" />
                    Download Recording
                  </a>
                </div>
              </div>
            ) : recording && recording.status === 'processing' ? (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center justify-center gap-2 text-blue-800">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <p className="text-sm">Your recording is being processed. This may take a few minutes...</p>
                </div>
              </div>
            ) : null}
            
            <div className="text-center text-sm text-slate-600">
              <p>Interview created on {interview?.createdAt ? new Date(interview.createdAt).toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric'
              }) : 'N/A'}</p>
            </div>
            <div className="pt-4">
              <p className="text-xs text-slate-500 text-center">
                You can now close this window. The team at {interview?.companyName} will review your responses.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === 'error') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-8">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>
            <CardTitle>Unable to Load Interview</CardTitle>
          </CardHeader>
          <CardContent>
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === 'welcome') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-8">
        <Card className="max-w-2xl w-full">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center">
              <Video className="h-8 w-8 text-indigo-600" />
            </div>
            <CardTitle className="text-3xl">Welcome, {interview?.intervieweeName}!</CardTitle>
            <CardDescription className="text-base mt-2">
              You've been invited to participate in an AI-powered interview
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-slate-50 p-6 rounded-lg space-y-3">
              <h3 className="font-semibold text-slate-900">What to expect:</h3>
              <p className="text-sm text-slate-600">
                Our AI interviewer will ask you about your experience with <strong>{interview?.companyName}</strong>. 
                This is a {interview?.businessType === 'b2b' ? 'business-focused' : 'personal experience'} interview 
                from the {interview?.industry} industry.
              </p>
              <p className="text-sm text-slate-600">
                <strong>Duration:</strong> Approximately {interview?.expectedDuration} minutes
              </p>
              <p className="text-sm text-slate-600">
                The conversation will be natural and conversational. Take your time with your responses, 
                and feel free to elaborate on your experiences.
              </p>
            </div>

            {interview?.goals && interview.goals.length > 0 && (
              <div className="bg-blue-50 p-6 rounded-lg">
                <h3 className="font-semibold text-slate-900 mb-2">Interview Goals:</h3>
                <ul className="space-y-1">
                  {interview.goals.map((goal, idx) => (
                    <li key={idx} className="text-sm text-slate-600 flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      {goal}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="bg-slate-50 p-4 rounded-lg">
              <p className="text-xs text-slate-500">
                <strong>Privacy:</strong> This interview will be recorded and shared with {interview?.companyName}. 
                Your responses will be used for testimonial and feedback purposes.
              </p>
            </div>

            <Button
              onClick={() => {
                if (interview?.requireNameConfirmation === 'yes') {
                  setStep('name-confirm');
                } else {
                  requestPermissions();
                }
              }}
              size="lg"
              className="w-full gap-2"
            >
              <Video className="h-5 w-5" />
              Continue to Setup
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === 'name-confirm') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-8">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Confirm Your Name</CardTitle>
            <CardDescription>Please verify your name before we begin</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="name">Your Name</Label>
              <Input
                id="name"
                value={confirmedName}
                onChange={(e) => setConfirmedName(e.target.value)}
                placeholder="Enter your name"
              />
            </div>
            <Button
              onClick={requestPermissions}
              disabled={!confirmedName.trim()}
              size="lg"
              className="w-full"
            >
              Confirm and Continue
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === 'setup') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Camera & Microphone Setup</CardTitle>
              <CardDescription>
                Make sure you're well-lit and centered in the frame
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Video Preview */}
              <div className="relative bg-slate-900 rounded-lg overflow-hidden aspect-video">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                
                {/* Framing guide overlay */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute inset-0 border-2 border-dashed border-white/30 m-12"></div>
                  <div className="absolute top-4 left-4 bg-black/50 text-white text-xs px-2 py-1 rounded">
                    Position yourself in the center
                  </div>
                </div>

                {!videoEnabled && (
                  <div className="absolute inset-0 bg-slate-900 flex items-center justify-center">
                    <VideoOff className="h-12 w-12 text-slate-400" />
                  </div>
                )}
              </div>

              {/* Controls */}
              <div className="flex gap-4 justify-center">
                <Button
                  variant={videoEnabled ? "default" : "destructive"}
                  onClick={toggleVideo}
                  className="gap-2"
                >
                  {videoEnabled ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
                  {videoEnabled ? "Camera On" : "Camera Off"}
                </Button>
                <Button
                  variant={audioEnabled ? "default" : "destructive"}
                  onClick={toggleAudio}
                  className="gap-2"
                >
                  {audioEnabled ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                  {audioEnabled ? "Mic On" : "Mic Off"}
                </Button>
              </div>

              {/* Device Selection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="camera">Camera</Label>
                  <select
                    id="camera"
                    value={selectedCamera}
                    onChange={(e) => switchDevice('video', e.target.value)}
                    className="w-full px-3 py-2 border rounded-md mt-1"
                  >
                    {devices.cameras.map(device => (
                      <option key={device.deviceId} value={device.deviceId}>
                        {device.label || `Camera ${device.deviceId.slice(0, 5)}`}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="microphone">Microphone</Label>
                  <select
                    id="microphone"
                    value={selectedMicrophone}
                    onChange={(e) => switchDevice('audio', e.target.value)}
                    className="w-full px-3 py-2 border rounded-md mt-1"
                  >
                    {devices.microphones.map(device => (
                      <option key={device.deviceId} value={device.deviceId}>
                        {device.label || `Microphone ${device.deviceId.slice(0, 5)}`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {interview?.allowVideoDisable === 'yes' && (
                <Alert>
                  <Camera className="h-4 w-4" />
                  <AlertDescription>
                    You can disable your video and complete this as an audio-only interview if you prefer.
                  </AlertDescription>
                </Alert>
              )}

              <Button
                onClick={startCountdown}
                size="lg"
                className="w-full gap-2"
              >
                <CheckCircle2 className="h-5 w-5" />
                I'm Ready - Start Interview
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tips for a Great Interview</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  Position yourself in the center of the frame
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  Ensure good lighting (face the light source)
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  Find a quiet location with minimal background noise
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  Speak naturally and take your time with responses
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  Look at the camera when speaking
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (step === 'countdown') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-9xl font-bold text-indigo-600 mb-4">
            {countdown}
          </div>
          <p className="text-2xl text-slate-600">Starting interview...</p>
        </div>
      </div>
    );
  }

  if (step === 'interview') {
    const handleEndInterview = async () => {
      if (window.confirm('Are you sure you want to end this interview?')) {
        console.log('User clicked End Interview');
        const callObject = callObjectRef.current;
        if (callObject) {
          console.log('Leaving Daily.co room...');
          await callObject.leave();
        } else {
          console.error('No call object found!');
        }
      }
    };
    
    return (
      <div className="min-h-screen relative">
        {/* Daily.co iframe will be injected here */}
        
        {/* Top Control Bar - ALWAYS VISIBLE */}
        <div className="fixed top-0 left-0 right-0 z-[2000] bg-black/80 backdrop-blur-sm text-white px-4 py-3 flex items-center justify-between">
          {/* Left: Status Indicators */}
          <div className="flex items-center gap-4">
            {/* Recording Status */}
            {isRecording ? (
              <div className="flex items-center gap-2 bg-red-600 px-3 py-1.5 rounded-full">
                <div className="w-2.5 h-2.5 bg-white rounded-full animate-pulse"></div>
                <span className="text-sm font-semibold">Recording</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 bg-yellow-600 px-3 py-1.5 rounded-full">
                <div className="w-2.5 h-2.5 bg-white rounded-full"></div>
                <span className="text-sm font-semibold">Not Recording</span>
              </div>
            )}
            
            {/* Interview Info */}
            <div className="text-sm">
              <span className="text-slate-300">Interview with</span>
              <span className="ml-1 font-semibold">{interview?.companyName || 'TBD'}</span>
            </div>
          </div>
          
          {/* Right: End Button */}
          <Button 
            onClick={handleEndInterview}
            variant="destructive"
            size="lg"
            className="shadow-lg font-semibold"
          >
            End Interview
          </Button>
        </div>
      </div>
    );
  }

  return null;
}

