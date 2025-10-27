import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Video, Clock, CheckCircle2, XCircle, Loader2, Copy, ExternalLink } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";

export default function AdminDashboard() {
  const { user } = useAuth();
  const interviewsQuery = trpc.interview.list.useQuery();

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case 'in_progress':
        return <Clock className="h-4 w-4 text-blue-600" />;
      case 'failed':
      case 'expired':
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-slate-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "px-2 py-1 rounded-full text-xs font-medium";
    switch (status) {
      case 'completed':
        return `${baseClasses} bg-green-100 text-green-700`;
      case 'in_progress':
        return `${baseClasses} bg-blue-100 text-blue-700`;
      case 'failed':
      case 'expired':
        return `${baseClasses} bg-red-100 text-red-700`;
      default:
        return `${baseClasses} bg-slate-100 text-slate-700`;
    }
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
            <span className="text-sm text-slate-600">{user?.name || user?.email}</span>
            <Link href="/">
              <Button variant="outline" size="sm">Home</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Interview Dashboard</h2>
            <p className="text-slate-600 mt-1">Manage and monitor your AI-powered interviews</p>
          </div>
          <div className="flex gap-3">
            <Link href="/admin/quick-create">
              <Button size="lg" variant="outline" className="gap-2">
                <Plus className="h-5 w-5" />
                Quick Create
              </Button>
            </Link>
            <Link href="/admin/create-interview">
              <Button size="lg" className="gap-2">
                <Plus className="h-5 w-5" />
                Create Interview
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Interviews</CardDescription>
              <CardTitle className="text-3xl">
                {interviewsQuery.data?.length || 0}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Completed</CardDescription>
              <CardTitle className="text-3xl text-green-600">
                {interviewsQuery.data?.filter(i => i.status === 'completed').length || 0}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>In Progress</CardDescription>
              <CardTitle className="text-3xl text-blue-600">
                {interviewsQuery.data?.filter(i => i.status === 'in_progress').length || 0}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Scheduled</CardDescription>
              <CardTitle className="text-3xl text-slate-600">
                {interviewsQuery.data?.filter(i => i.status === 'scheduled').length || 0}
              </CardTitle>
            </CardHeader>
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
                <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
              </div>
            ) : interviewsQuery.data && interviewsQuery.data.length > 0 ? (
              <div className="space-y-4">
                {interviewsQuery.data.map((interview) => (
                  <div
                    key={interview.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      {getStatusIcon(interview.status)}
                      <div>
                        <h3 className="font-semibold text-slate-900">
                          {interview.intervieweeName}
                        </h3>
                        <p className="text-sm text-slate-600">
                          {interview.companyName} • {interview.industry}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          Created {new Date(interview.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={getStatusBadge(interview.status)}>
                        {interview.status.replace('_', ' ')}
                      </span>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="gap-2"
                        onClick={() => {
                          const interviewUrl = `${window.location.origin}/interview/${interview.uniqueLink}`;
                          navigator.clipboard.writeText(interviewUrl);
                          toast.success('Interview link copied to clipboard!');
                        }}
                      >
                        <Copy className="h-4 w-4" />
                        Copy Link
                      </Button>
                      <Link href={`/interview/${interview.uniqueLink}`} target="_blank">
                        <Button 
                          variant="default" 
                          size="sm"
                          className="gap-2"
                        >
                          <ExternalLink className="h-4 w-4" />
                          Open
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Video className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  No interviews yet
                </h3>
                <p className="text-slate-600 mb-4">
                  Create your first interview to get started
                </p>
                <Link href="/admin/create-interview">
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Create Interview
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

