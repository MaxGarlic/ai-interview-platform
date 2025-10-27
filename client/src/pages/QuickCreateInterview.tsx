import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Video, Zap, CheckCircle2, Copy, ArrowLeft } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";

export default function QuickCreateInterview() {
  const [intervieweeName, setIntervieweeName] = useState("");
  const [createdLink, setCreatedLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const createMutation = trpc.interview.quickCreate.useMutation({
    onSuccess: (data) => {
      setCreatedLink(`${window.location.origin}/interview/${data.uniqueLink}`);
    },
  });

  const handleSubmit = () => {
    if (!intervieweeName.trim()) {
      alert("Please enter the interviewee's name");
      return;
    }

    createMutation.mutate({
      intervieweeName: intervieweeName.trim(),
    });
  };

  const copyLink = () => {
    if (createdLink) {
      navigator.clipboard.writeText(createdLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (createdLink) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle2 className="h-6 w-6 text-green-600" />
            </div>
            <CardTitle className="text-2xl">Interview Created!</CardTitle>
            <CardDescription>
              Share this link with your interviewee. You can add more details later.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
              <div className="flex items-center justify-between gap-4">
                <code className="text-sm flex-1 break-all">{createdLink}</code>
                <Button
                  onClick={copyLink}
                  variant="outline"
                  size="sm"
                  className="shrink-0"
                >
                  {copied ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 mr-2" />
                      Copy
                    </>
                  )}
                </Button>
              </div>
            </div>

            <Alert>
              <AlertDescription>
                <strong>Note:</strong> This is a quick interview with minimal details. 
                You can edit it later from the admin dashboard to add email, phone, questions, and more.
              </AlertDescription>
            </Alert>

            <div className="flex gap-3">
              <Link href={`/admin/edit-interview/${createMutation.data?.id}`} className="flex-1">
                <Button variant="outline" className="w-full">
                  Add Details Now
                </Button>
              </Link>
              <Button 
                onClick={() => {
                  setCreatedLink(null);
                  setIntervieweeName("");
                }}
                className="flex-1"
              >
                Create Another
              </Button>
            </div>

            <Link href="/admin/dashboard">
              <Button variant="ghost" className="w-full">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Video className="h-6 w-6 text-indigo-600" />
            <h1 className="text-xl font-bold text-slate-900">AI Interview Platform</h1>
          </div>
          <Link href="/admin/dashboard">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Zap className="h-8 w-8 text-yellow-500" />
            <h2 className="text-3xl font-bold text-slate-900">Quick Create Interview</h2>
          </div>
          <p className="text-slate-600">
            Create an interview in seconds with just a name. Add more details later.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Interviewee Information</CardTitle>
            <CardDescription>
              Enter the interviewee's name to generate an interview link instantly
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Interviewee Name *</Label>
              <Input
                id="name"
                placeholder="e.g., John Smith"
                value={intervieweeName}
                onChange={(e) => setIntervieweeName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSubmit();
                  }
                }}
              />
            </div>

            <Alert className="bg-blue-50 border-blue-200">
              <AlertDescription className="text-sm text-blue-900">
                <strong>Quick Create Benefits:</strong>
                <ul className="mt-2 space-y-1 list-disc list-inside">
                  <li>Generate interview link instantly</li>
                  <li>Start interviews immediately</li>
                  <li>Add email, phone, questions later</li>
                  <li>Edit anytime from dashboard</li>
                </ul>
              </AlertDescription>
            </Alert>

            <div className="flex gap-3">
              <Link href="/admin/dashboard" className="flex-1">
                <Button variant="outline" className="w-full">
                  Cancel
                </Button>
              </Link>
              <Button
                onClick={handleSubmit}
                disabled={createMutation.isPending || !intervieweeName.trim()}
                className="flex-1"
              >
                {createMutation.isPending ? (
                  <>Creating...</>
                ) : (
                  <>
                    <Zap className="h-4 w-4 mr-2" />
                    Create Interview
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

