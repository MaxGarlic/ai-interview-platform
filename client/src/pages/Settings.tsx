import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Settings as SettingsIcon, Save, CheckCircle2 } from "lucide-react";

export default function Settings() {
  const [agentId, setAgentId] = useState(localStorage.getItem('elevenLabsAgentId') || '');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    localStorage.setItem('elevenLabsAgentId', agentId);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-3 mb-6">
          <SettingsIcon className="h-8 w-8 text-indigo-600" />
          <h1 className="text-3xl font-bold text-slate-900">Settings</h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>ElevenLabs Conversational AI</CardTitle>
            <CardDescription>
              Configure your AI voice agent for conducting interviews
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="agentId">Agent ID</Label>
              <Input
                id="agentId"
                value={agentId}
                onChange={(e) => setAgentId(e.target.value)}
                placeholder="Enter your ElevenLabs Agent ID"
                className="font-mono"
              />
              <p className="text-sm text-slate-500">
                Find your Agent ID in the ElevenLabs dashboard under Conversational AI
              </p>
            </div>

            {saved && (
              <Alert className="bg-green-50 border-green-200">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  Settings saved successfully!
                </AlertDescription>
              </Alert>
            )}

            <Button onClick={handleSave} className="gap-2">
              <Save className="h-4 w-4" />
              Save Settings
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>How to Get Your Agent ID</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-600">
            <ol className="list-decimal list-inside space-y-2">
              <li>Go to <a href="https://elevenlabs.io/app/conversational-ai" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">ElevenLabs Conversational AI</a></li>
              <li>Select your agent or create a new one</li>
              <li>Copy the Agent ID from the agent details</li>
              <li>Paste it in the field above and save</li>
            </ol>
            <p className="mt-4 text-slate-700">
              The AI agent will automatically join interview sessions and conduct conversations with interviewees.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

