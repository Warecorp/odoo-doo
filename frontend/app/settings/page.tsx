"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings, Key, Check, AlertCircle, Brain } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

const MODELS = [
  { id: "claude-sonnet-4-5-20250929", name: "Claude Sonnet 4.5", description: "Balanced performance" },
  { id: "claude-opus-4-6", name: "Claude Opus 4.6", description: "Most powerful" },
];

export default function SettingsPage() {
  const [apiKey, setApiKey] = useState("");
  const [selectedModel, setSelectedModel] = useState("claude-sonnet-4-5-20250929");
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    // Load saved API key from localStorage
    const savedKey = localStorage.getItem("anthropic_api_key");
    if (savedKey) {
      setApiKey(savedKey);
    }

    // Load saved model preference
    const savedModel = localStorage.getItem("anthropic_model");
    if (savedModel) {
      setSelectedModel(savedModel);
    }
  }, []);

  const handleSave = async () => {
    if (!apiKey.trim()) {
      setError("API key cannot be empty");
      return;
    }

    if (!apiKey.startsWith("sk-ant-")) {
      setError("Invalid API key format. Should start with 'sk-ant-'");
      return;
    }

    setTesting(true);
    setError("");

    try {
      // Test the API key by initializing the backend
      const res = await fetch(`${API_URL}/api/ai/init`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: apiKey.trim() }),
      });

      if (!res.ok) {
        throw new Error("Failed to validate API key");
      }

      // Save to localStorage
      localStorage.setItem("anthropic_api_key", apiKey.trim());
      localStorage.setItem("anthropic_model", selectedModel);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to save API key");
    } finally {
      setTesting(false);
    }
  };

  const handleClear = () => {
    localStorage.removeItem("anthropic_api_key");
    setApiKey("");
    setSaved(false);
    setError("");
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Settings className="w-8 h-8 text-[#714B67]" />
          Settings
        </h1>
        <p className="text-gray-500 mt-1">Configure your Odoo Doo application</p>
      </div>

      <div className="space-y-6">
        {/* API Key Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Key className="w-5 h-5" />
              Anthropic API Key
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-gray-600 mb-4">
                Your API key is used to power the AI Assistant feature. Get your API key from{" "}
                <a
                  href="https://console.anthropic.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#714B67] hover:underline"
                >
                  console.anthropic.com
                </a>
              </p>

              <div className="space-y-3">
                <div className="flex gap-2">
                  <Input
                    type={showKey ? "text" : "password"}
                    placeholder="sk-ant-api03-..."
                    value={apiKey}
                    onChange={(e) => {
                      setApiKey(e.target.value);
                      setError("");
                      setSaved(false);
                    }}
                    className="flex-1 font-mono text-sm"
                  />
                  <Button
                    variant="outline"
                    onClick={() => setShowKey(!showKey)}
                  >
                    {showKey ? "Hide" : "Show"}
                  </Button>
                </div>

                {error && (
                  <div className="flex items-center gap-2 text-red-600 text-sm">
                    <AlertCircle className="w-4 h-4" />
                    {error}
                  </div>
                )}

                {saved && (
                  <div className="flex items-center gap-2 text-green-600 text-sm">
                    <Check className="w-4 h-4" />
                    API key saved successfully!
                  </div>
                )}

                <div className="flex gap-2">
                  <Button
                    onClick={handleSave}
                    disabled={testing || !apiKey.trim()}
                    className="bg-[#714B67] hover:bg-[#5a3a52]"
                  >
                    {testing ? "Testing..." : "Save API Key"}
                  </Button>
                  {apiKey && (
                    <Button
                      variant="outline"
                      onClick={handleClear}
                    >
                      Clear
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="border-t pt-4 mt-4">
              <h4 className="text-sm font-semibold mb-2">Security Note</h4>
              <p className="text-xs text-gray-600">
                Your API key is stored locally in your browser and is only sent to your local backend server.
                It is never transmitted to any third-party services except Anthropic's API.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Model Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5" />
              AI Model Selection
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-gray-600 mb-4">
                Choose which Claude model to use for AI Assistant queries. Your selection will be saved as the default.
              </p>

              <div className="space-y-3">
                <Select value={selectedModel} onValueChange={setSelectedModel}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select model" />
                  </SelectTrigger>
                  <SelectContent>
                    {MODELS.map((model) => (
                      <SelectItem key={model.id} value={model.id}>
                        <div className="flex flex-col">
                          <span className="font-medium">{model.name}</span>
                          <span className="text-xs text-gray-500">{model.description}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="bg-gray-50 rounded p-3 text-sm">
                  <div className="space-y-2">
                    <div>
                      <span className="font-semibold">Sonnet 4.5:</span> Balanced speed and intelligence. Recommended for SQL queries.
                    </div>
                    <div>
                      <span className="font-semibold">Opus 4.6:</span> Most capable model. Best for complex queries and analysis.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Future Settings Sections */}
        <Card className="opacity-50">
          <CardHeader>
            <CardTitle>Additional Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-500">
              More configuration options coming soon...
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
