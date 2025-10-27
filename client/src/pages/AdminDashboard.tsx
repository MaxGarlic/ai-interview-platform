import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Plus, Video, Clock, CheckCircle2, XCircle, Loader2, Copy, ExternalLink, Play, Download, CheckSquare, Square } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [selectedInterview, setSelectedInterview] = useState<any>(null);
  const [viewRecordingModal, setViewRecordingModal] = useState(false);
  
  const interviewsQuery = trpc.interview.list.useQuery();
  const updateStatusMutation = trpc.interview.updateStatus.useMutation({
    onSuccess: () => {
      interviewsQuery.refetch();
      toast.success("Status updated successfully");
    },
  });
  const releaseInterviewMutation = trpc.interview.releaseInterview.useMutation({
    onSuccess: () => {
      interviewsQuery.refetch();
      toast.success("Release status updated");
    },
  });
  const getRecordingsQuery = trpc.interview.getRecordings.useQuery(
    { interviewId: selectedInterview?.id || '' },
    { enabled: !!selectedInterview?.id && viewRecordingModal }
  );

  const statusOptions = [
    { value: 'designed', label: 'Designed', color: 'slate' },
    { value: 'sent', label: 'Sent', color: 'blue' },
    { value: 'scheduled', label: 'Scheduled', color: 'purple' },
    { value: 'started', label: 'Started', color: 'cyan' },
    { value: 'in_progress', label: 'In Progress', color: 'blue' },
    { value: 'following_up', label: 'Following Up', color: 'yellow' },
    { value: 'short_interview', label: 'Short Interview', color: 'green' },
    { value: 'request_long_interview', label: 'Request Long Interview', color: 'orange' },
    { value: 'long_interview', label: 'Long Interview', color: 'green' },
    { value: 'completed', label: 'Completed', color: 'green' },
    { value: 'send_to_tacklebox', label: 'Send to Tacklebox', color: 'indigo' },
    { value: 'sent_to_tacklebox', label: 'Sent to Tacklebox', color: 'indigo' },
    { value: 'expired', label: 'Expired', color: 'red' },
    { value: 'failed', label: 'Failed', color: 'red' },
  ];

  const getStatusColor = (status: string) => {
    const statusOption = statusOptions.find(opt => opt.value === status);
    return statusOption?.color || 'slate';
  };

  const getStatusIcon = (status: string) => {
    const completedStatuses = ['completed', 'short_interview', 'long_interview', 'sent_to_tacklebox'];
    const inProgressStatuses = ['in_progress', 'started', 'following_up'];
    const failedStatuses = ['failed', 'expired'];
    
    if (completedStatuses.includes(status)) {
      return <CheckCircle2 className="h-4 w-4 text-green-600" />;
    } else if (inProgressStatuses.includes(status)) {
      return <Clock className="h-4 w-4 text-blue-600" />;
    } else if (failedStatuses.includes(status)) {
      return <XCircle className="h-4 w-4 text-red-600" />;
    }
    return <Clock className="h-4 w-4 text-slate-400" />;
  };

  const getStatusBadge = (status: string) => {
    const color = getStatusColor(status);
    return `px-2 py-1 rounded-full text-xs font-medium bg-${color}-100 text-${color}-700`;
  };

  const handleStatusChange = (interviewId: string, newStatus: string) => {
    updateStatusMutation.mutate({ id: interviewId, status: newStatus as any });
  };

  const handleReleaseToggle = (interviewId: string, currentReleased: string) => {
    const newReleased = currentReleased === 'yes' ? 'no' : 'yes';
    releaseInterviewMutation.mutate({ id: interviewId, released: newReleased as any });
  };

  const handleViewRecording = (interview: any) => {
    setSelectedInterview(interview);
    setViewRecordingModal(true);
  };

  const copyInterviewLink = (uniqueLink: string) => {
    const link = `${window.location.origin}/interview/${uniqueLink}`;
    navigator.clipboard.writeText(link);
    toast.success("Interview link copied to clipboard!");
  };

  const openInterviewLink = (uniqueLink: string) => {
    const link = `${window.location.origin}/interview/${uniqueLink}`;
    window.open(link, '_blank');
  };

  const interviews = interviewsQuery.data || [];
  const stats = {
    total: interviews.length,
    completed: interviews.filter(i => ['completed', 'short_interview', 'long_interview'].includes(i.status)).length,
    inProgress: interviews.filter(i => ['in_progress', 'started', 'following_up'].includes(i.status)).length,
    scheduled: interviews.filter(i => ['designed', 'sent', 'scheduled'].includes(i.status)).length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Video className="h-6 w-6 text-indigo-600" />
            <h1 className="text-xl font-bold text-slate-900">AI Interview Platform</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-600">{user?.name}</span>
            <Link href="/">
              <Button variant="outline" size="sm">Home</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-3xl font-bold text-slate-900">Interview Dashboard</h2>
              <p className="text-slate-600 mt-1">Manage and monitor your AI-powered interviews</p>
            </div>
            <div className="flex gap-2">
              <Link href="/admin/quick-create">
                <Button variant="outline" className="gap-2">
                  <Plus className="h-4 w-4" />
                  Quick Create
                </Button>
              </Link>
              <Link href="/admin/create">
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Create Interview
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-slate-600">Total Interviews</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">{stats.total}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-slate-600">Completed</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">{stats.completed}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-slate-600">In Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">{stats.inProgress}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-slate-600">Scheduled</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-600">{stats.scheduled}</div>
              </CardContent>
            </Card>
          </div>

          {/* Interviews List */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Interviews</CardTitle>
              <CardDescription>View and manage all your interviews</CardDescription>
            </CardHeader>
            <CardContent>
              {interviewsQuery.isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
                </div>
              ) : interviews.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                  <p>No interviews yet. Create your first interview to get started!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {interviews.map((interview: any) => (
                    <div
                      key={interview.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        {getStatusIcon(interview.status)}
                        <div className="flex-1">
                          <h3 className="font-semibold text-slate-900">{interview.intervieweeName}</h3>
                          <p className="text-sm text-slate-600">
                            {interview.companyName} • {interview.industry}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            Created {new Date(interview.createdAt).toLocaleDateString()}
                            {interview.completedAt && ` • Completed ${new Date(interview.completedAt).toLocaleDateString()}`}
                          </p>
                        </div>
                        
                        {/* Status Selector */}
                        <div className="w-48">
                          <Select
                            value={interview.status}
                            onValueChange={(value) => handleStatusChange(interview.id, value)}
                          >
                            <SelectTrigger className={getStatusBadge(interview.status)}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {statusOptions.map(option => (
                                <SelectItem key={option.value} value={option.value}>
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Release Checkbox */}
                        <div className="flex items-center gap-2 ml-4">
                          <Checkbox
                            id={`release-${interview.id}`}
                            checked={interview.released === 'yes'}
                            onCheckedChange={() => handleReleaseToggle(interview.id, interview.released)}
                          />
                          <Label htmlFor={`release-${interview.id}`} className="text-sm cursor-pointer">
                            Released
                          </Label>
                        </div>
                      </div>

                      <div className="flex gap-2 ml-4">
                        {['completed', 'short_interview', 'long_interview'].includes(interview.status) && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewRecording(interview)}
                            className="gap-2"
                          >
                            <Play className="h-4 w-4" />
                            View Recording
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyInterviewLink(interview.uniqueLink)}
                          className="gap-2"
                        >
                          <Copy className="h-4 w-4" />
                          Copy Link
                        </Button>
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => openInterviewLink(interview.uniqueLink)}
                          className="gap-2"
                        >
                          <ExternalLink className="h-4 w-4" />
                          Open
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Recording Viewer Modal */}
      <Dialog open={viewRecordingModal} onOpenChange={setViewRecordingModal}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Interview Recording: {selectedInterview?.intervieweeName}</DialogTitle>
            <DialogDescription>
              {selectedInterview?.companyName} • {selectedInterview?.industry}
              {selectedInterview?.completedAt && (
                <span className="ml-2">
                  • Completed {new Date(selectedInterview.completedAt).toLocaleDateString()}
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {getRecordingsQuery.isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
              </div>
            ) : getRecordingsQuery.data && getRecordingsQuery.data.length > 0 ? (
              <>
                {getRecordingsQuery.data.map((recording: any) => (
                  <div key={recording.id}>
                    {recording.status === 'ready' && recording.dailyDownloadUrl ? (
                      <>
                        <video
                          controls
                          className="w-full rounded-lg"
                          src={recording.dailyDownloadUrl}
                        >
                          Your browser does not support the video tag.
                        </video>
                        <div className="flex items-center justify-between mt-4">
                          <div className="text-sm text-slate-600">
                            <p>Duration: {recording.duration ? `${Math.floor(recording.duration / 60)}m ${recording.duration % 60}s` : 'Unknown'}</p>
                            <p>Format: {recording.format || 'mp4'}</p>
                            {recording.fileSize && <p>Size: {(recording.fileSize / 1024 / 1024).toFixed(2)} MB</p>}
                          </div>
                          <Button
                            onClick={() => window.open(recording.dailyDownloadUrl, '_blank')}
                            className="gap-2"
                          >
                            <Download className="h-4 w-4" />
                            Download Recording
                          </Button>
                        </div>
                      </>
                    ) : recording.status === 'processing' ? (
                      <div className="text-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin text-indigo-600 mx-auto mb-4" />
                        <p className="text-slate-600">Recording is being processed...</p>
                        <p className="text-sm text-slate-500 mt-2">This may take a few minutes. Please check back later.</p>
                      </div>
                    ) : (
                      <div className="text-center py-12 text-slate-500">
                        <p>Recording not available yet</p>
                      </div>
                    )}
                  </div>
                ))}
              </>
            ) : (
              <div className="text-center py-12 text-slate-500">
                <p>No recording found for this interview</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

