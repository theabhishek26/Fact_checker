import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Shield, AlertTriangle, CheckCircle, Clock, ExternalLink, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface FactCheckResult {
  id: string;
  text: string;
  status: "checking" | "verified" | "disputed" | "false";
  confidence: number;
  sources: Array<{
    title: string;
    url: string;
    credibility: number;
  }>;
  analysis: string;
  createdAt: string;
}

export default function FactCheck() {
  const [inputText, setInputText] = useState("");
  const [activeTab, setActiveTab] = useState("new");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Mock data for demonstration
  const mockFactChecks: FactCheckResult[] = [
    {
      id: "1",
      text: "The unemployment rate in the US is at a historic low of 3.2%",
      status: "verified",
      confidence: 0.89,
      sources: [
        { title: "Bureau of Labor Statistics", url: "https://bls.gov", credibility: 0.95 },
        { title: "Reuters Economic Report", url: "https://reuters.com", credibility: 0.88 }
      ],
      analysis: "According to recent BLS data, unemployment rates have indeed reached near-historic lows, though the exact figure varies by month.",
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
    },
    {
      id: "2", 
      text: "Electric vehicles produce zero emissions during operation",
      status: "disputed",
      confidence: 0.72,
      sources: [
        { title: "EPA Environmental Report", url: "https://epa.gov", credibility: 0.92 },
        { title: "MIT Technology Review", url: "https://technologyreview.com", credibility: 0.85 }
      ],
      analysis: "While EVs produce no direct emissions, electricity generation for charging may still produce emissions depending on the power grid's energy mix.",
      createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
    },
    {
      id: "3",
      text: "COVID-19 vaccines contain microchips for tracking",
      status: "false",
      confidence: 0.99,
      sources: [
        { title: "CDC Vaccine Information", url: "https://cdc.gov", credibility: 0.97 },
        { title: "WHO Fact Sheet", url: "https://who.int", credibility: 0.96 }
      ],
      analysis: "This claim has been thoroughly debunked by multiple health organizations. Vaccines contain no tracking devices.",
      createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString()
    }
  ];

  const factCheckMutation = useMutation({
    mutationFn: async (text: string) => {
      // Simulate fact checking process
      const response = await new Promise(resolve => {
        setTimeout(() => {
          resolve({
            id: Date.now().toString(),
            text,
            status: Math.random() > 0.5 ? "verified" : "disputed",
            confidence: 0.7 + Math.random() * 0.3,
            sources: [
              { title: "Associated Press", url: "https://apnews.com", credibility: 0.91 },
              { title: "Fact Check Database", url: "https://factcheck.org", credibility: 0.87 }
            ],
            analysis: "Analysis in progress. This is a simulated fact-check result for demonstration purposes.",
            createdAt: new Date().toISOString()
          });
        }, 3000);
      });
      return response;
    },
    onSuccess: (data) => {
      toast({
        title: "Fact Check Complete",
        description: "Your statement has been analyzed and verified against multiple sources.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/fact-checks"] });
      setInputText("");
      setActiveTab("history");
    },
    onError: (error) => {
      toast({
        title: "Fact Check Failed",
        description: "Unable to verify the statement. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleFactCheck = () => {
    if (!inputText.trim()) {
      toast({
        title: "Enter Statement",
        description: "Please enter a statement to fact-check.",
        variant: "destructive",
      });
      return;
    }
    factCheckMutation.mutate(inputText);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "verified": return <CheckCircle className="w-5 h-5 text-emerald-400" />;
      case "disputed": return <AlertTriangle className="w-5 h-5 text-amber-400" />;
      case "false": return <Shield className="w-5 h-5 text-red-400" />;
      case "checking": return <Clock className="w-5 h-5 text-blue-400" />;
      default: return <Search className="w-5 h-5 text-slate-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "verified": return "bg-emerald-500/20 text-emerald-400";
      case "disputed": return "bg-amber-500/20 text-amber-400";
      case "false": return "bg-red-500/20 text-red-400";
      case "checking": return "bg-blue-500/20 text-blue-400";
      default: return "bg-slate-500/20 text-slate-400";
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Less than an hour ago";
    if (diffInHours === 1) return "1 hour ago";
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return "1 day ago";
    return `${diffInDays} days ago`;
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-50">
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-slate-900 border-b border-slate-800 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-50">Fact Checking</h2>
              <p className="text-sm text-slate-400">Verify information accuracy with AI-powered fact checking</p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge className="bg-emerald-500/20 text-emerald-400">
                3 Verified Today
              </Badge>
              <Badge className="bg-amber-500/20 text-amber-400">
                1 Disputed
              </Badge>
              <Badge className="bg-red-500/20 text-red-400">
                1 False
              </Badge>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="bg-slate-800 border-slate-700">
              <TabsTrigger value="new" className="data-[state=active]:bg-slate-700">
                New Fact Check
              </TabsTrigger>
              <TabsTrigger value="history" className="data-[state=active]:bg-slate-700">
                History
              </TabsTrigger>
              <TabsTrigger value="trending" className="data-[state=active]:bg-slate-700">
                Trending Claims
              </TabsTrigger>
            </TabsList>

            <TabsContent value="new">
              <div className="max-w-4xl">
                <Card className="bg-slate-900 border-slate-800">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Shield className="w-6 h-6 mr-2 text-blue-400" />
                      Statement Verification
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Enter statement to fact-check:
                      </label>
                      <Textarea
                        placeholder="Paste or type the statement you want to verify..."
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        className="min-h-32 bg-slate-800 border-slate-700 text-slate-50 resize-none"
                        disabled={factCheckMutation.isPending}
                      />
                    </div>

                    {factCheckMutation.isPending && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-400">Analyzing statement...</span>
                          <span className="text-slate-400">AI verification in progress</span>
                        </div>
                        <Progress value={75} className="h-2" />
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                            <span className="text-slate-400">Parsing content</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                            <span className="text-slate-400">Searching sources</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div>
                            <span className="text-slate-400">Cross-referencing</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-slate-500 rounded-full"></div>
                            <span className="text-slate-500">Generating report</span>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex space-x-3">
                      <Button 
                        onClick={handleFactCheck}
                        disabled={factCheckMutation.isPending || !inputText.trim()}
                        className="bg-blue-500 hover:bg-blue-600 text-white"
                      >
                        {factCheckMutation.isPending ? "Checking..." : "Fact Check"}
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={() => setInputText("")}
                        className="border-slate-700 text-slate-300 hover:bg-slate-800"
                      >
                        Clear
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* How it works */}
                <Card className="bg-slate-900 border-slate-800 mt-6">
                  <CardHeader>
                    <CardTitle className="text-lg">How Fact Checking Works</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="text-center">
                        <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                          <Search className="w-6 h-6 text-blue-400" />
                        </div>
                        <h3 className="font-semibold text-slate-50 mb-2">1. Analysis</h3>
                        <p className="text-sm text-slate-400">AI breaks down your statement into verifiable claims</p>
                      </div>
                      <div className="text-center">
                        <div className="w-12 h-12 bg-emerald-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                          <Shield className="w-6 h-6 text-emerald-400" />
                        </div>
                        <h3 className="font-semibold text-slate-50 mb-2">2. Verification</h3>
                        <p className="text-sm text-slate-400">Cross-references with trusted databases and sources</p>
                      </div>
                      <div className="text-center">
                        <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                          <CheckCircle className="w-6 h-6 text-purple-400" />
                        </div>
                        <h3 className="font-semibold text-slate-50 mb-2">3. Results</h3>
                        <p className="text-sm text-slate-400">Provides verdict with confidence scores and sources</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="history">
              <div className="space-y-4">
                {mockFactChecks.map((factCheck) => (
                  <Card key={factCheck.id} className="bg-slate-900 border-slate-800">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start space-x-3">
                          {getStatusIcon(factCheck.status)}
                          <div className="flex-1">
                            <p className="text-slate-50 leading-relaxed mb-2">{factCheck.text}</p>
                            <div className="flex items-center space-x-4 text-sm text-slate-400">
                              <Badge className={getStatusColor(factCheck.status)}>
                                {factCheck.status}
                              </Badge>
                              <span>Confidence: {(factCheck.confidence * 100).toFixed(0)}%</span>
                              <span>{formatTimeAgo(factCheck.createdAt)}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="border-t border-slate-800 pt-4">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          <div>
                            <h4 className="font-medium text-slate-50 mb-2">Analysis</h4>
                            <p className="text-sm text-slate-300 leading-relaxed">{factCheck.analysis}</p>
                          </div>
                          <div>
                            <h4 className="font-medium text-slate-50 mb-2">Sources ({factCheck.sources.length})</h4>
                            <div className="space-y-2">
                              {factCheck.sources.map((source, index) => (
                                <div key={index} className="flex items-center justify-between p-2 bg-slate-800 rounded">
                                  <div className="flex items-center space-x-2">
                                    <ExternalLink className="w-3 h-3 text-slate-400" />
                                    <span className="text-sm text-slate-300">{source.title}</span>
                                  </div>
                                  <Badge className="bg-slate-700 text-slate-300 text-xs">
                                    {(source.credibility * 100).toFixed(0)}% credible
                                  </Badge>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="trending">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="bg-slate-900 border-slate-800">
                  <CardHeader>
                    <CardTitle className="text-lg">Most Disputed Claims</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {[
                        "Economic growth reached 15% last quarter",
                        "New climate policy will reduce emissions by 50%",
                        "Unemployment benefits increased nationwide"
                      ].map((claim, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-slate-800 rounded-lg">
                          <span className="text-sm text-slate-300">{claim}</span>
                          <Badge className="bg-amber-500/20 text-amber-400">Disputed</Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-slate-900 border-slate-800">
                  <CardHeader>
                    <CardTitle className="text-lg">Recently Verified</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {[
                        "Stock market hit record high this week",
                        "New infrastructure bill passed Senate",
                        "Tech sector employment up 8% this year"
                      ].map((claim, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-slate-800 rounded-lg">
                          <span className="text-sm text-slate-300">{claim}</span>
                          <Badge className="bg-emerald-500/20 text-emerald-400">Verified</Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}