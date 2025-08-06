import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Brain, Zap, Activity, Settings, CheckCircle, AlertCircle, Cpu, Database } from "lucide-react";

interface AIModel {
  id: string;
  name: string;
  description: string;
  type: string;
  status: "active" | "inactive" | "training" | "error";
  accuracy: number;
  latency: number;
  requests: number;
  provider: string;
  version: string;
  enabled: boolean;
}

export default function AIModelsPage() {
  const [selectedCategory, setSelectedCategory] = useState("all");

  const { data: models, isLoading } = useQuery<AIModel[]>({
    queryKey: ["/api/models/performance"],
    refetchInterval: 30000,
  });

  // Mock AI models data
  const mockModels: AIModel[] = [
    {
      id: "sentiment-analyzer",
      name: "Sentiment Analysis",
      description: "Advanced sentiment analysis using transformer models",
      type: "NLP",
      status: "active",
      accuracy: 94.2,
      latency: 150,
      requests: 2847,
      provider: "HuggingFace",
      version: "v2.1.0",
      enabled: true
    },
    {
      id: "bias-detector",
      name: "Bias Detection",
      description: "Detects various forms of bias in textual content",
      type: "NLP",
      status: "active",
      accuracy: 87.6,
      latency: 280,
      requests: 1523,
      provider: "HuggingFace",
      version: "v1.8.2",
      enabled: true
    },
    {
      id: "text-classifier",
      name: "Content Classification",
      description: "Multi-class content categorization model",
      type: "NLP",
      status: "active",
      accuracy: 91.3,
      latency: 120,
      requests: 3921,
      provider: "HuggingFace",
      version: "v3.0.1",
      enabled: true
    },
    {
      id: "image-analyzer",
      name: "Visual Content Analysis",
      description: "Computer vision model for image content analysis",
      type: "Vision",
      status: "training",
      accuracy: 89.1,
      latency: 450,
      requests: 892,
      provider: "HuggingFace",
      version: "v1.5.0",
      enabled: false
    },
    {
      id: "fact-checker",
      name: "Fact Verification",
      description: "AI-powered fact-checking and verification system",
      type: "NLP",
      status: "active",
      accuracy: 82.4,
      latency: 520,
      requests: 1167,
      provider: "Custom",
      version: "v2.3.1",
      enabled: true
    },
    {
      id: "language-detector",
      name: "Language Detection",
      description: "Multi-language detection and identification",
      type: "NLP",
      status: "active",
      accuracy: 98.7,
      latency: 85,
      requests: 5234,
      provider: "HuggingFace",
      version: "v1.9.0",
      enabled: true
    }
  ];

  const allModels = [...(models || []), ...mockModels];
  
  const filteredModels = allModels.filter(model => 
    selectedCategory === "all" || model.type.toLowerCase() === selectedCategory.toLowerCase()
  );

  const modelStats = {
    total: allModels.length,
    active: allModels.filter(m => m.status === "active").length,
    training: allModels.filter(m => m.status === "training").length,
    avgAccuracy: allModels.reduce((sum, m) => sum + m.accuracy, 0) / allModels.length,
    totalRequests: allModels.reduce((sum, m) => sum + m.requests, 0)
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active": return <CheckCircle className="w-4 h-4 text-emerald-400" />;
      case "training": return <Activity className="w-4 h-4 text-blue-400 animate-pulse" />;
      case "error": return <AlertCircle className="w-4 h-4 text-red-400" />;
      default: return <Settings className="w-4 h-4 text-slate-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-emerald-500/20 text-emerald-400";
      case "training": return "bg-blue-500/20 text-blue-400";
      case "error": return "bg-red-500/20 text-red-400";
      default: return "bg-slate-500/20 text-slate-400";
    }
  };

  const getAccuracyColor = (accuracy: number) => {
    if (accuracy >= 90) return "text-emerald-400";
    if (accuracy >= 80) return "text-amber-400";
    return "text-red-400";
  };

  const getLatencyColor = (latency: number) => {
    if (latency <= 200) return "text-emerald-400";
    if (latency <= 500) return "text-amber-400";
    return "text-red-400";
  };

  if (isLoading) {
    return (
      <div className="flex h-screen bg-slate-950 text-slate-50">
        <div className="flex-1 p-6">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-slate-800 rounded w-64"></div>
            <div className="grid grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-24 bg-slate-800 rounded"></div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-48 bg-slate-800 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-950 text-slate-50">
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-slate-900 border-b border-slate-800 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-50">AI Models</h2>
              <p className="text-sm text-slate-400">Monitor and manage AI model performance</p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge className="bg-emerald-500/20 text-emerald-400">
                {modelStats.active} Active
              </Badge>
              <Badge className="bg-blue-500/20 text-blue-400">
                {modelStats.training} Training
              </Badge>
              <Badge className="bg-slate-500/20 text-slate-400">
                {modelStats.avgAccuracy.toFixed(1)}% Avg Accuracy
              </Badge>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">
          {/* Stats Overview */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-4 text-center">
                <Brain className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                <div className="text-2xl font-bold text-slate-50">{modelStats.total}</div>
                <div className="text-sm text-slate-400">Total Models</div>
              </CardContent>
            </Card>
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-4 text-center">
                <Zap className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                <div className="text-2xl font-bold text-emerald-400">{modelStats.active}</div>
                <div className="text-sm text-slate-400">Active Models</div>
              </CardContent>
            </Card>
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-4 text-center">
                <Activity className="w-8 h-8 text-amber-400 mx-auto mb-2" />
                <div className="text-2xl font-bold text-amber-400">{modelStats.avgAccuracy.toFixed(1)}%</div>
                <div className="text-sm text-slate-400">Avg Accuracy</div>
              </CardContent>
            </Card>
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-4 text-center">
                <Database className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                <div className="text-2xl font-bold text-purple-400">{modelStats.totalRequests.toLocaleString()}</div>
                <div className="text-sm text-slate-400">Total Requests</div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="bg-slate-800 border-slate-700">
              <TabsTrigger value="overview" className="data-[state=active]:bg-slate-700">
                Model Overview
              </TabsTrigger>
              <TabsTrigger value="performance" className="data-[state=active]:bg-slate-700">
                Performance Metrics
              </TabsTrigger>
              <TabsTrigger value="settings" className="data-[state=active]:bg-slate-700">
                Configuration
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <div className="space-y-6">
                {/* Category Filter */}
                <div className="flex space-x-2">
                  <Button
                    variant={selectedCategory === "all" ? "default" : "outline"}
                    onClick={() => setSelectedCategory("all")}
                    className="bg-slate-800 border-slate-700"
                  >
                    All Models
                  </Button>
                  <Button
                    variant={selectedCategory === "nlp" ? "default" : "outline"}
                    onClick={() => setSelectedCategory("nlp")}
                    className="bg-slate-800 border-slate-700"
                  >
                    NLP Models
                  </Button>
                  <Button
                    variant={selectedCategory === "vision" ? "default" : "outline"}
                    onClick={() => setSelectedCategory("vision")}
                    className="bg-slate-800 border-slate-700"
                  >
                    Vision Models
                  </Button>
                </div>

                {/* Models Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {filteredModels.map((model) => (
                    <Card key={model.id} className="bg-slate-900 border-slate-800">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center">
                              <Brain className="w-5 h-5 text-blue-400" />
                            </div>
                            <div>
                              <CardTitle className="text-lg">{model.name}</CardTitle>
                              <p className="text-sm text-slate-400">{model.provider} • {model.version}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge className={getStatusColor(model.status)}>
                              {getStatusIcon(model.status)}
                              <span className="ml-1">{model.status}</span>
                            </Badge>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <p className="text-sm text-slate-300">{model.description}</p>
                        
                        <div className="grid grid-cols-3 gap-4">
                          <div className="text-center">
                            <div className={`text-lg font-bold ${getAccuracyColor(model.accuracy)}`}>
                              {model.accuracy}%
                            </div>
                            <div className="text-xs text-slate-400">Accuracy</div>
                          </div>
                          <div className="text-center">
                            <div className={`text-lg font-bold ${getLatencyColor(model.latency)}`}>
                              {model.latency}ms
                            </div>
                            <div className="text-xs text-slate-400">Latency</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-slate-50">
                              {model.requests.toLocaleString()}
                            </div>
                            <div className="text-xs text-slate-400">Requests</div>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-slate-400">Performance</span>
                            <span className="text-slate-300">{model.accuracy}%</span>
                          </div>
                          <Progress value={model.accuracy} className="h-1.5" />
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <Badge className={`bg-${model.type === 'NLP' ? 'blue' : 'purple'}-500/20 text-${model.type === 'NLP' ? 'blue' : 'purple'}-400`}>
                            {model.type}
                          </Badge>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-slate-400">Enabled</span>
                            <Switch checked={model.enabled} />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="performance">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Accuracy Chart */}
                <Card className="bg-slate-900 border-slate-800">
                  <CardHeader>
                    <CardTitle>Model Accuracy Comparison</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {filteredModels.map((model) => (
                        <div key={model.id} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-slate-300">{model.name}</span>
                            <span className={`text-sm font-medium ${getAccuracyColor(model.accuracy)}`}>
                              {model.accuracy}%
                            </span>
                          </div>
                          <div className="w-full bg-slate-700 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${
                                model.accuracy >= 90 ? 'bg-emerald-500' :
                                model.accuracy >= 80 ? 'bg-amber-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${model.accuracy}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Latency Chart */}
                <Card className="bg-slate-900 border-slate-800">
                  <CardHeader>
                    <CardTitle>Response Time Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {filteredModels.map((model) => (
                        <div key={model.id} className="flex items-center justify-between p-3 bg-slate-800 rounded-lg">
                          <div>
                            <div className="text-sm font-medium text-slate-50">{model.name}</div>
                            <div className="text-xs text-slate-400">{model.provider}</div>
                          </div>
                          <div className="text-right">
                            <div className={`text-sm font-medium ${getLatencyColor(model.latency)}`}>
                              {model.latency}ms
                            </div>
                            <div className="text-xs text-slate-400">avg response</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Request Volume */}
                <Card className="bg-slate-900 border-slate-800">
                  <CardHeader>
                    <CardTitle>Request Volume</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {filteredModels.map((model) => (
                        <div key={model.id} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-slate-300">{model.name}</span>
                            <span className="text-sm font-medium text-slate-50">
                              {model.requests.toLocaleString()}
                            </span>
                          </div>
                          <div className="w-full bg-slate-700 rounded-full h-2">
                            <div 
                              className="h-2 rounded-full bg-blue-500"
                              style={{ width: `${(model.requests / Math.max(...filteredModels.map(m => m.requests))) * 100}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* System Resources */}
                <Card className="bg-slate-900 border-slate-800">
                  <CardHeader>
                    <CardTitle>System Resources</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-300">CPU Usage</span>
                        <span className="text-sm text-amber-400">67%</span>
                      </div>
                      <Progress value={67} className="h-2" />
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-300">Memory Usage</span>
                        <span className="text-sm text-emerald-400">43%</span>
                      </div>
                      <Progress value={43} className="h-2" />
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-300">GPU Usage</span>
                        <span className="text-sm text-blue-400">82%</span>
                      </div>
                      <Progress value={82} className="h-2" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="settings">
              <Card className="bg-slate-900 border-slate-800">
                <CardHeader>
                  <CardTitle>Model Configuration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="text-lg font-medium text-slate-50 mb-4">Global Settings</h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-slate-50">Auto-scaling</div>
                          <div className="text-xs text-slate-400">Automatically scale models based on demand</div>
                        </div>
                        <Switch defaultChecked />
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-slate-50">Performance Monitoring</div>
                          <div className="text-xs text-slate-400">Monitor model performance metrics</div>
                        </div>
                        <Switch defaultChecked />
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-slate-50">Error Notifications</div>
                          <div className="text-xs text-slate-400">Send alerts when models fail</div>
                        </div>
                        <Switch defaultChecked />
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-800 pt-6">
                    <h4 className="text-lg font-medium text-slate-50 mb-4">Model Management</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Button variant="outline" className="bg-slate-800 border-slate-700 text-slate-300">
                        <Settings className="w-4 h-4 mr-2" />
                        Configure Models
                      </Button>
                      <Button variant="outline" className="bg-slate-800 border-slate-700 text-slate-300">
                        <Cpu className="w-4 h-4 mr-2" />
                        Resource Allocation
                      </Button>
                      <Button variant="outline" className="bg-slate-800 border-slate-700 text-slate-300">
                        <Activity className="w-4 h-4 mr-2" />
                        Performance Tuning
                      </Button>
                      <Button variant="outline" className="bg-slate-800 border-slate-700 text-slate-300">
                        <Database className="w-4 h-4 mr-2" />
                        Model Registry
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}