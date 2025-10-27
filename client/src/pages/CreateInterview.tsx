import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Plus, X, Copy, CheckCircle2, GripVertical } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";
import { industryTemplates, getTemplateByIndustry } from "@shared/questionTemplates";

export default function CreateInterview() {
  const [, setLocation] = useLocation();
  const [intervieweeName, setIntervieweeName] = useState("");
  const [intervieweeEmail, setIntervieweeEmail] = useState("");
  const [intervieweePhone, setIntervieweePhone] = useState("");
  const [intervieweeDescription, setIntervieweeDescription] = useState("");
  const [internalContact, setInternalContact] = useState("");
  const [internalContactEmail, setInternalContactEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [businessType, setBusinessType] = useState<'b2b' | 'b2c'>('b2b');
  const [industry, setIndustry] = useState("");
  const [goals, setGoals] = useState<string[]>([""]);
  const [customQuestions, setCustomQuestions] = useState<{ id: string; text: string; order: number }[]>([]);
  const [interviewType, setInterviewType] = useState<'initial' | 'deep-dive'>('initial');
  const [audioOnly, setAudioOnly] = useState<'yes' | 'no'>('no');
  const [allowVideoDisable, setAllowVideoDisable] = useState<'yes' | 'no'>('no');
  const [requireNameConfirmation, setRequireNameConfirmation] = useState<'yes' | 'no'>('no');
  const [expectedDuration, setExpectedDuration] = useState(30);
  const [createdLink, setCreatedLink] = useState<string | null>(null);

  const createMutation = trpc.interview.create.useMutation({
    onSuccess: (data) => {
      const fullLink = `${window.location.origin}/interview/${data.uniqueLink}`;
      setCreatedLink(fullLink);
      toast.success("Interview created successfully!");
    },
    onError: (error) => {
      toast.error(`Failed to create interview: ${error.message}`);
    },
  });

  const handleIndustryChange = (selectedIndustry: string) => {
    setIndustry(selectedIndustry);
    const template = getTemplateByIndustry(selectedIndustry);
    if (template) {
      setCustomQuestions(template.questions);
    }
  };

  const addGoal = () => {
    if (goals.length < 3) {
      setGoals([...goals, ""]);
    }
  };

  const updateGoal = (index: number, value: string) => {
    const newGoals = [...goals];
    newGoals[index] = value;
    setGoals(newGoals);
  };

  const removeGoal = (index: number) => {
    setGoals(goals.filter((_, i) => i !== index));
  };

  const addCustomQuestion = () => {
    const newId = `custom-${Date.now()}`;
    setCustomQuestions([
      ...customQuestions,
      { id: newId, text: "", order: customQuestions.length + 1 },
    ]);
  };

  const updateCustomQuestion = (id: string, text: string) => {
    setCustomQuestions(
      customQuestions.map(q => q.id === id ? { ...q, text } : q)
    );
  };

  const removeCustomQuestion = (id: string) => {
    setCustomQuestions(customQuestions.filter(q => q.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const filteredGoals = goals.filter(g => g.trim() !== "");
    const filteredQuestions = customQuestions.filter(q => q.text.trim() !== "");

    await createMutation.mutateAsync({
      intervieweeName,
      intervieweeEmail: intervieweeEmail || undefined,
      intervieweePhone: intervieweePhone || undefined,
      intervieweeDescription: intervieweeDescription || undefined,
      internalContact: internalContact || undefined,
      internalContactEmail: internalContactEmail || undefined,
      companyName,
      businessType,
      industry,
      interviewType,
      audioOnly,
      goals: filteredGoals.length > 0 ? filteredGoals : undefined,
      customQuestions: filteredQuestions.length > 0 ? filteredQuestions : undefined,
      allowVideoDisable,
      requireNameConfirmation,
      expectedDuration,
    });
  };

  const copyLink = () => {
    if (createdLink) {
      navigator.clipboard.writeText(createdLink);
      toast.success("Link copied to clipboard!");
    }
  };

  if (createdLink) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-8">
        <Card className="max-w-2xl w-full">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
            <CardTitle className="text-2xl">Interview Created!</CardTitle>
            <CardDescription>
              Share this link with {intervieweeName} to start the interview
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-slate-100 p-4 rounded-lg">
              <Label className="text-sm font-medium text-slate-700 mb-2 block">
                Interview Link
              </Label>
              <div className="flex gap-2">
                <Input value={createdLink} readOnly className="font-mono text-sm" />
                <Button onClick={copyLink} variant="outline" className="gap-2">
                  <Copy className="h-4 w-4" />
                  Copy
                </Button>
              </div>
            </div>
            <div className="flex gap-2">
              <Link href="/admin/dashboard" className="flex-1">
                <Button variant="outline" className="w-full">
                  View Dashboard
                </Button>
              </Link>
              <Button 
                onClick={() => {
                  setCreatedLink(null);
                  // Reset form
                  setIntervieweeName("");
                  setIntervieweeEmail("");
                  setIntervieweePhone("");
                  setIntervieweeDescription("");
                  setInternalContact("");
                  setInternalContactEmail("");
                  setCompanyName("");
                  setGoals([""]);
                  setCustomQuestions([]);                }}
                className="flex-1"
              >
                Create Another
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const filteredIndustries = industryTemplates.filter(t => t.businessType === businessType);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <Link href="/admin/dashboard">
            <Button variant="ghost" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </header>

      <main className="container max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900">Create New Interview</h2>
          <p className="text-slate-600 mt-1">Configure your AI-powered interview in minutes</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>Who will be interviewed?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="intervieweeName">Interviewee Name *</Label>
                <Input
                  id="intervieweeName"
                  value={intervieweeName}
                  onChange={(e) => setIntervieweeName(e.target.value)}
                  placeholder="John Doe"
                  required
                />
              </div>
              <div>
                <Label htmlFor="intervieweeEmail">Interviewee Email</Label>
                <Input
                  id="intervieweeEmail"
                  type="email"
                  value={intervieweeEmail}
                  onChange={(e) => setIntervieweeEmail(e.target.value)}
                  placeholder="john@example.com"
                />
              </div>
              <div>
                <Label htmlFor="intervieweePhone">Cell Phone</Label>
                <Input
                  id="intervieweePhone"
                  type="tel"
                  value={intervieweePhone}
                  onChange={(e) => setIntervieweePhone(e.target.value)}
                  placeholder="+1 (555) 123-4567"
                />
              </div>
              <div>
                <Label htmlFor="intervieweeDescription">Description / Context</Label>
                <Textarea
                  id="intervieweeDescription"
                  value={intervieweeDescription}
                  onChange={(e) => setIntervieweeDescription(e.target.value)}
                  placeholder="Background information about the interviewee, their role, or context for this interview..."
                  rows={3}
                />
              </div>
              <div>
                <Label htmlFor="companyName">Company Name *</Label>
                <Input
                  id="companyName"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Acme Corp"
                  required
                />
              </div>
            </CardContent>
          </Card>

          {/* Internal Point of Contact */}
          <Card>
            <CardHeader>
              <CardTitle>Internal Point of Contact</CardTitle>
              <CardDescription>Who is managing this interview internally?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="internalContact">Contact Name</Label>
                <Input
                  id="internalContact"
                  value={internalContact}
                  onChange={(e) => setInternalContact(e.target.value)}
                  placeholder="Jane Smith"
                />
              </div>
              <div>
                <Label htmlFor="internalContactEmail">Contact Email</Label>
                <Input
                  id="internalContactEmail"
                  type="email"
                  value={internalContactEmail}
                  onChange={(e) => setInternalContactEmail(e.target.value)}
                  placeholder="jane@yourcompany.com"
                />
              </div>
            </CardContent>
          </Card>

          {/* Interview Type & Industry */}
          <Card>
            <CardHeader>
              <CardTitle>Interview Type & Industry</CardTitle>
              <CardDescription>Select the interview style and industry</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Business Type *</Label>
                <div className="flex gap-4 mt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="businessType"
                      value="b2b"
                      checked={businessType === 'b2b'}
                      onChange={(e) => setBusinessType(e.target.value as 'b2b')}
                      className="w-4 h-4"
                    />
                    <span className="text-sm font-medium">B2B (Business outcomes)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="businessType"
                      value="b2c"
                      checked={businessType === 'b2c'}
                      onChange={(e) => setBusinessType(e.target.value as 'b2c')}
                      className="w-4 h-4"
                    />
                    <span className="text-sm font-medium">B2C (Personal experience)</span>
                  </label>
                </div>
              </div>
              <div>
                <Label>Interview Type *</Label>
                <div className="flex gap-4 mt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="interviewType"
                      value="initial"
                      checked={interviewType === 'initial'}
                      onChange={(e) => setInterviewType(e.target.value as 'initial')}
                      className="w-4 h-4"
                    />
                    <span className="text-sm font-medium">Initial (First-round discovery)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="interviewType"
                      value="deep-dive"
                      checked={interviewType === 'deep-dive'}
                      onChange={(e) => setInterviewType(e.target.value as 'deep-dive')}
                      className="w-4 h-4"
                    />
                    <span className="text-sm font-medium">Deep-Dive (Follow-up conversation)</span>
                  </label>
                </div>
              </div>
              <div>
                <Label>Recording Format *</Label>
                <div className="flex gap-4 mt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="audioOnly"
                      value="no"
                      checked={audioOnly === 'no'}
                      onChange={(e) => setAudioOnly(e.target.value as 'no')}
                      className="w-4 h-4"
                    />
                    <span className="text-sm font-medium">Video + Audio (Recommended)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="audioOnly"
                      value="yes"
                      checked={audioOnly === 'yes'}
                      onChange={(e) => setAudioOnly(e.target.value as 'yes')}
                      className="w-4 h-4"
                    />
                    <span className="text-sm font-medium">Audio Only</span>
                  </label>
                </div>
              </div>
              <div>
                <Label htmlFor="industry">Industry *</Label>
                <select
                  id="industry"
                  value={industry}
                  onChange={(e) => handleIndustryChange(e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                  required
                >
                  <option value="">Select industry...</option>
                  {filteredIndustries.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Interview Goals */}
          <Card>
            <CardHeader>
              <CardTitle>Interview Goals</CardTitle>
              <CardDescription>What are you trying to learn? (1-3 goals)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {goals.map((goal, index) => (
                <div key={index} className="flex gap-2">
                  <Textarea
                    value={goal}
                    onChange={(e) => updateGoal(index, e.target.value)}
                    placeholder={`Goal ${index + 1}: e.g., Understand ROI impact`}
                    rows={2}
                  />
                  {goals.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeGoal(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              {goals.length < 3 && (
                <Button type="button" variant="outline" onClick={addGoal} className="w-full gap-2">
                  <Plus className="h-4 w-4" />
                  Add Goal
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Custom Questions */}
          <Card>
            <CardHeader>
              <CardTitle>Interview Questions</CardTitle>
              <CardDescription>
                {industry ? "Standard questions loaded. Add or edit as needed." : "Select an industry to load standard questions"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {customQuestions.map((question, index) => (
                <div key={question.id} className="flex gap-2 items-start">
                  <div className="pt-2">
                    <GripVertical className="h-5 w-5 text-slate-400" />
                  </div>
                  <div className="flex-1">
                    <Label className="text-xs text-slate-500">Question {index + 1}</Label>
                    <Input
                      value={question.text}
                      onChange={(e) => updateCustomQuestion(question.id, e.target.value)}
                      placeholder="Enter your question..."
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeCustomQuestion(question.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={addCustomQuestion} className="w-full gap-2">
                <Plus className="h-4 w-4" />
                Add Custom Question
              </Button>
            </CardContent>
          </Card>

          {/* Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Interview Settings</CardTitle>
              <CardDescription>Configure interview behavior</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Allow interviewee to disable video</Label>
                  <p className="text-sm text-slate-500">Audio-only interview option</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allowVideoDisable === 'yes'}
                    onChange={(e) => setAllowVideoDisable(e.target.checked ? 'yes' : 'no')}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Require name confirmation</Label>
                  <p className="text-sm text-slate-500">Ask to confirm name before starting</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={requireNameConfirmation === 'yes'}
                    onChange={(e) => setRequireNameConfirmation(e.target.checked ? 'yes' : 'no')}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
              <div>
                <Label htmlFor="expectedDuration">Expected Duration (minutes)</Label>
                <select
                  id="expectedDuration"
                  value={expectedDuration}
                  onChange={(e) => setExpectedDuration(Number(e.target.value))}
                  className="w-full px-3 py-2 border rounded-md mt-1"
                >
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>60 minutes</option>
                </select>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Link href="/admin/dashboard" className="flex-1">
              <Button type="button" variant="outline" className="w-full">
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              disabled={createMutation.isPending}
              className="flex-1 gap-2"
            >
              {createMutation.isPending ? (
                <>
                  <span className="animate-spin">⏳</span>
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Create Interview
                </>
              )}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}

