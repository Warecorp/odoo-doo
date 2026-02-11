"use client";

import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Brain, Sparkles, Bot, Settings, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sql?: string;
  data?: any[];
  model?: string;
  timestamp: Date;
}

const MODELS = [
  { id: "claude-sonnet-4-5-20250929", name: "Sonnet 4.5", description: "Balanced" },
  { id: "claude-opus-4-6", name: "Opus 4.6", description: "Powerful" },
];

export default function AIChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [selectedModel, setSelectedModel] = useState("claude-sonnet-4-5-20250929");
  const [isInitialized, setIsInitialized] = useState(false);
  const [initError, setInitError] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-initialize with stored API key and load model preference
  useEffect(() => {
    // Load saved model preference (default to Sonnet 4.5)
    let savedModel = localStorage.getItem("anthropic_model") || "claude-sonnet-4-5-20250929";

    // Migration: Update old model IDs to new ones (including Haiku which doesn't work well)
    const oldModels: Record<string, string> = {
      "claude-haiku-4-5-20251001": "claude-sonnet-4-5-20250929",
      "claude-3-haiku-20240307": "claude-sonnet-4-5-20250929",
      "claude-3-sonnet-20240229": "claude-sonnet-4-5-20250929",
      "claude-3-5-sonnet-20240620": "claude-sonnet-4-5-20250929",
      "claude-3-5-sonnet-20241022": "claude-sonnet-4-5-20250929",
      "claude-3-opus-20240229": "claude-opus-4-6",
    };

    if (oldModels[savedModel]) {
      savedModel = oldModels[savedModel];
      localStorage.setItem("anthropic_model", savedModel);
    }

    setSelectedModel(savedModel);

    const savedKey = localStorage.getItem("anthropic_api_key");
    if (savedKey) {
      fetch(`${API_URL}/api/ai/init`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: savedKey }),
      })
        .then((res) => {
          if (res.ok) {
            setIsInitialized(true);
          } else {
            setInitError("Failed to initialize AI. Please check your API key in Settings.");
          }
        })
        .catch(() => {
          setInitError("Failed to connect to AI service.");
        });
    } else {
      setInitError("No API key found. Please configure your API key in Settings.");
    }
  }, []);

  const { data: suggestions } = useQuery({
    queryKey: ["ai", "suggestions"],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/ai/suggestions`);
      if (!res.ok) throw new Error("Failed to fetch suggestions");
      return res.json();
    },
    enabled: isInitialized,
  });

  const queryMutation = useMutation({
    mutationFn: async (question: string) => {
      const res = await fetch(`${API_URL}/api/ai/query`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, model: selectedModel }),
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({ error: "Unknown error" }));
        throw new Error(error.error || "Failed to query AI");
      }
      return res.json();
    },
    onSuccess: (data, question) => {
      const userMessage: Message = {
        id: Date.now().toString(),
        role: "user",
        content: question,
        timestamp: new Date(),
      };

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.explanation,
        sql: data.sql,
        data: data.data,
        model: data.model,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage, aiMessage]);
      setInput("");
    },
    onError: (error: Error) => {
      console.error("Query error:", error);
      const errorMessage: Message = {
        id: Date.now().toString(),
        role: "assistant",
        content: `Error: ${error.message}`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    },
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    console.log("Sending query:", input, "with model:", selectedModel);
    queryMutation.mutate(input);
  };

  if (!isInitialized) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <Brain className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">AI Assistant</h1>
          <p className="text-gray-500">Ask questions about your Odoo data using Claude AI</p>
        </div>

        <Card>
          <CardContent className="py-12 text-center">
            {initError ? (
              <>
                <AlertCircle className="w-12 h-12 mx-auto mb-4 text-orange-500" />
                <p className="text-gray-700 mb-4">{initError}</p>
                <Link href="/settings">
                  <Button className="bg-[#714B67] hover:bg-[#5a3a52]">
                    <Settings className="w-4 h-4 mr-2" />
                    Go to Settings
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Skeleton className="w-12 h-12 mx-auto mb-4 rounded-full" />
                <p className="text-gray-500">Initializing AI Assistant...</p>
              </>
            )}
          </CardContent>
        </Card>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="text-center p-6">
            <Bot className="w-8 h-8 mx-auto mb-2 text-primary" />
            <h3 className="font-semibold">Natural Language</h3>
            <p className="text-sm text-gray-500">Ask questions in plain English</p>
          </Card>
          <Card className="text-center p-6">
            <Brain className="w-8 h-8 mx-auto mb-2 text-primary" />
            <h3 className="font-semibold">Smart Queries</h3>
            <p className="text-sm text-gray-500">AI converts questions to SQL</p>
          </Card>
          <Card className="text-center p-6">
            <Sparkles className="w-8 h-8 mx-auto mb-2 text-primary" />
            <h3 className="font-semibold">Model Selection</h3>
            <p className="text-sm text-gray-500">Choose Haiku, Sonnet, or Opus</p>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">AI Chat</h1>
          <p className="text-sm text-gray-500">Ask questions about your data</p>
        </div>
        <Select
          value={selectedModel}
          onValueChange={(value) => {
            setSelectedModel(value);
            localStorage.setItem("anthropic_model", value);
          }}
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Model" />
          </SelectTrigger>
          <SelectContent>
            {MODELS.map((model) => (
              <SelectItem key={model.id} value={model.id}>
                {model.name} ({model.description})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card className="flex-1 flex flex-col">
        <ScrollArea ref={scrollRef} className="flex-1 p-4">
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">Try asking:</p>
              <div className="space-y-2">
                {suggestions?.suggestions?.slice(0, 5).map((suggestion: string, i: number) => (
                  <Button
                    key={i}
                    variant="outline"
                    className="w-full justify-start text-left"
                    onClick={() => {
                      setInput(suggestion);
                      queryMutation.mutate(suggestion);
                    }}
                  >
                    {suggestion}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex gap-3",
                    message.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  {message.role === "assistant" && (
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="bg-primary text-primary-foreground">AI</AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={cn(
                      "rounded-lg p-3",
                      message.role === "user"
                        ? "bg-primary text-primary-foreground max-w-[80%]"
                        : "bg-gray-100 max-w-[95%]"
                    )}
                  >
                    {message.data && message.data.length > 0 ? (
                      <div>
                        <p className="text-xs font-semibold text-gray-600 mb-2">
                          {message.data.length} {message.data.length === 1 ? 'result' : 'results'}
                        </p>
                        <div className="overflow-x-auto max-h-96 overflow-y-auto border rounded">
                          <table className="w-full text-xs">
                            <thead className="bg-gray-200 sticky top-0">
                              <tr>
                                {Object.keys(message.data[0]).map((key) => (
                                  <th key={key} className="px-3 py-2 text-left font-semibold border-b">
                                    {key}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {message.data.map((row: any, i: number) => (
                                <tr key={i} className="border-b hover:bg-gray-50">
                                  {Object.values(row).map((value: any, j: number) => (
                                    <td key={j} className="px-3 py-2">
                                      {value === null ? (
                                        <span className="text-gray-400 italic">null</span>
                                      ) : typeof value === 'number' ? (
                                        value.toLocaleString()
                                      ) : (
                                        String(value)
                                      )}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ) : message.data && message.data.length === 0 ? (
                      <p className="text-sm text-gray-500 italic">No results found</p>
                    ) : (
                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    )}
                  </div>
                </div>
              ))}
              {queryMutation.isPending && (
                <div className="flex gap-3">
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className="bg-primary text-primary-foreground">AI</AvatarFallback>
                  </Avatar>
                  <div className="bg-gray-100 rounded-lg p-3">
                    <Skeleton className="h-4 w-48" />
                  </div>
                </div>
              )}
            </div>
          )}
        </ScrollArea>

        <div className="p-4 border-t">
          <div className="flex gap-2">
            <Input
              placeholder="Ask a question..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              className="flex-1"
              disabled={queryMutation.isPending}
            />
            <Button onClick={handleSend} disabled={queryMutation.isPending}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
