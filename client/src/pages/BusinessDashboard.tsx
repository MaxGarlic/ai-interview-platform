import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Briefcase, CheckCircle2, Clock, FileText, Loader2, Video, Mic } from "lucide-react";
import { Link } from "wouter";

export default function BusinessDashboard() {
  const { user, loading: authLoading } = useAuth();
  const { data: interviews, isLoading } = trpc.interview.list.useQuery();

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>Please log in to access the business dashboard</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  // Calculate statistics
  const totalInterviews = interviews?.length || 0;
  const requestedInterviews = interviews?.filter(i => i.status === "scheduled").length || 0;
  const inProgressInterviews = interviews?.filter(i => i.status === "in_progress").length || 0;
  const completedInterviews = interviews?.filter(i => i.status === "completed").length || 0;

  // Group interviews by type
  const initialInterviews = interviews?.filter(i => i.interviewType === "initial") || [];
  const deepDiveInterviews = interviews?.filter(i => i.interviewType === "deep-dive") || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Video className="h-6 w-6 text-blue-600" />
            <h1 className="text-xl font-bold text-slate-900">AI Interview Platform</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-600">{user.name || user.email}</span>
            <Button variant="outline" size="sm" asChild>
              <Link href="/">Home</Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8 space-y-8">
        {/* Welcome Section */}
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Business Dashboard</h2>
          <p className="text-slate-600 mt-2">View and manage your interview results</p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Interviews</CardTitle>
              <Briefcase className="h-4 w-4 text-slate-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalInterviews}</div>
              <p className="text-xs text-slate-600 mt-1">All time</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Requested</CardTitle>
              <Clock className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{requestedInterviews}</div>
              <p className="text-xs text-slate-600 mt-1">Awaiting response</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">In Progress</CardTitle>
              <Loader2 className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{inProgressInterviews}</div>
              <p className="text-xs text-slate-600 mt-1">Currently active</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completedInterviews}</div>
              <p className="text-xs text-slate-600 mt-1">Ready to review</p>
            </CardContent>
          </Card>
        </div>

        {/* Interview Types Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Initial Interviews */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600" />
                Initial Interviews
              </CardTitle>
              <CardDescription>
                First-round customer discovery interviews
              </CardDescription>
            </CardHeader>
            <CardContent>
              {initialInterviews.length === 0 ? (
                <p className="text-sm text-slate-500">No initial interviews yet</p>
              ) : (
                <div className="space-y-3">
                  {initialInterviews.map((interview) => (
                    <div
                      key={interview.id}
                      className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm">{interview.intervieweeName}</p>
                          {interview.audioOnly === "yes" && (
                            <Mic className="h-3 w-3 text-slate-500" />
                          )}
                        </div>
                        <p className="text-xs text-slate-600">{interview.companyName}</p>
                      </div>
                      <div className="text-right">
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            interview.status === "completed"
                              ? "bg-green-100 text-green-700"
                              : interview.status === "in_progress"
                              ? "bg-orange-100 text-orange-700"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {interview.status.replace("_", " ")}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Deep-Dive Interviews */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-purple-600" />
                Deep-Dive Interviews
              </CardTitle>
              <CardDescription>
                In-depth follow-up conversations
              </CardDescription>
            </CardHeader>
            <CardContent>
              {deepDiveInterviews.length === 0 ? (
                <p className="text-sm text-slate-500">No deep-dive interviews yet</p>
              ) : (
                <div className="space-y-3">
                  {deepDiveInterviews.map((interview) => (
                    <div
                      key={interview.id}
                      className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm">{interview.intervieweeName}</p>
                          {interview.audioOnly === "yes" && (
                            <Mic className="h-3 w-3 text-slate-500" />
                          )}
                        </div>
                        <p className="text-xs text-slate-600">{interview.companyName}</p>
                      </div>
                      <div className="text-right">
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            interview.status === "completed"
                              ? "bg-green-100 text-green-700"
                              : interview.status === "in_progress"
                              ? "bg-orange-100 text-orange-700"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {interview.status.replace("_", " ")}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* All Interviews List */}
        <Card>
          <CardHeader>
            <CardTitle>All Interviews</CardTitle>
            <CardDescription>Complete list of all interviews</CardDescription>
          </CardHeader>
          <CardContent>
            {!interviews || interviews.length === 0 ? (
              <div className="text-center py-12">
                <Briefcase className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-900 mb-2">No interviews yet</h3>
                <p className="text-slate-600">Interviews will appear here once they are created</p>
              </div>
            ) : (
              <div className="space-y-3">
                {interviews.map((interview) => (
                  <div
                    key={interview.id}
                    className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:border-slate-300 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <h4 className="font-medium">{interview.intervieweeName}</h4>
                        <span className="text-xs px-2 py-1 bg-slate-100 text-slate-700 rounded">
                          {interview.interviewType}
                        </span>
                        {interview.audioOnly === "yes" && (
                          <span className="text-xs px-2 py-1 bg-amber-100 text-amber-700 rounded flex items-center gap-1">
                            <Mic className="h-3 w-3" />
                            Audio Only
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-slate-600">
                        <span>{interview.companyName}</span>
                        <span>•</span>
                        <span>{interview.industry}</span>
                        <span>•</span>
                        <span>{interview.businessType.toUpperCase()}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                          interview.status === "completed"
                            ? "bg-green-100 text-green-700"
                            : interview.status === "in_progress"
                            ? "bg-orange-100 text-orange-700"
                            : interview.status === "scheduled"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {interview.status.replace("_", " ")}
                      </span>
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

