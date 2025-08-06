import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Search, Filter, Download, Eye, TrendingUp, AlertTriangle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { AnalysisJob, AnalysisResult } from "@shared/schema";

export default function ContentAnalysis() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedJob, setSelectedJob] = useState<AnalysisJob | null>(null);

  const { data: jobs, isLoading } = useQuery<AnalysisJob[]>({
    queryKey: ["/api/analysis/recent"],
    refetchInterval: 10000,
  });

  const { data: analysisResults } = useQuery<any[]>({
    queryKey: ["/api/analysis", selectedJob?.id],
    enabled: !!selectedJob,
  });

  const filteredJobs = jobs?.filter(job => 
    job.filename.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.contentType.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-emerald-500/20 text-emerald-400";
      case "processing": return "bg-blue-500/20 text-blue-400";
      case "failed": return "bg-red-500/20 text-red-400";
      default: return "bg-amber-500/20 text-amber-400";
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment?.toUpperCase()) {
      case "POSITIVE": return "text-emerald-400";
      case "NEGATIVE": return "text-red-400";
      default: return "text-amber-400";
    }
  };

  const renderAnalysisResults = (job: AnalysisJob) => {
    if (!job.results) return <p className="text-slate-400">No analysis results available</p>;

    const results = job.results as Record<string, any>;

    return (
      <div className="space-y-6">
        {results.sentiment && (
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-blue-400" />
                Sentiment Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-4">
                <span className="text-slate-300">Overall Sentiment:</span>
                <Badge className={getSentimentColor(results.sentiment.label)}>
                  {results.sentiment.label}
                </Badge>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div 
                  className="h-2 rounded-full bg-gradient-to-r from-red-500 via-amber-500 to-emerald-500"
                  style={{ width: `${(results.sentiment.confidence * 100)}%` }}
                />
              </div>
              <p className="text-sm text-slate-400 mt-2">
                Confidence: {(results.sentiment.confidence * 100).toFixed(1)}%
              </p>
            </CardContent>
          </Card>
        )}

        {results.classification && (
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Filter className="w-5 h-5 mr-2 text-purple-400" />
                Content Classification
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-300">Category:</span>
                <Badge className="bg-purple-500/20 text-purple-400">
                  {results.classification.label}
                </Badge>
              </div>
              <p className="text-sm text-slate-400">
                Confidence: {(results.classification.confidence * 100).toFixed(1)}%
              </p>
            </CardContent>
          </Card>
        )}

        {results.bias && (
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2 text-amber-400" />
                Bias Detection
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-300">Bias Detected:</span>
                <Badge className={results.bias.bias_detected ? "bg-red-500/20 text-red-400" : "bg-emerald-500/20 text-emerald-400"}>
                  {results.bias.bias_detected ? "Yes" : "No"}
                </Badge>
              </div>
              <p className="text-sm text-slate-300 mb-2">{results.bias.analysis}</p>
              <p className="text-sm text-slate-400">
                Confidence: {(results.bias.confidence * 100).toFixed(1)}%
              </p>
            </CardContent>
          </Card>
        )}

        {results.summarization && (
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Eye className="w-5 h-5 mr-2 text-emerald-400" />
                Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-300 leading-relaxed mb-2">{results.summarization.summary}</p>
              <p className="text-sm text-slate-400">
                Confidence: {(results.summarization.confidence * 100).toFixed(1)}%
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex h-screen bg-slate-950 text-slate-50">
        <div className="flex-1 p-6">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-slate-800 rounded w-64"></div>
            <div className="h-4 bg-slate-800 rounded w-96"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-96 bg-slate-800 rounded"></div>
              <div className="h-96 bg-slate-800 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-950 text-slate-50 overflow-hidden">
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-slate-900 border-b border-slate-800 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-50">Content Analysis</h2>
              <p className="text-sm text-slate-400">Detailed analysis results and insights</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <Input
                  placeholder="Search analyses..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-slate-800 border-slate-700 text-slate-50 w-64"
                />
              </div>
              <Button variant="outline" className="bg-slate-800 hover:bg-slate-700 border-slate-700">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden">
          {/* Analysis List */}
          <div className="w-1/3 bg-slate-900 border-r border-slate-800 overflow-y-auto">
            <div className="p-4">
              <h3 className="text-lg font-semibold text-slate-50 mb-4">Recent Analysis</h3>
              <div className="space-y-3">
                {filteredJobs.map((job) => (
                  <Card 
                    key={job.id} 
                    className={`cursor-pointer transition-colors ${
                      selectedJob?.id === job.id 
                        ? "bg-blue-500/10 border-blue-500/30" 
                        : "bg-slate-800 border-slate-700 hover:bg-slate-750"
                    }`}
                    onClick={() => setSelectedJob(job)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-slate-50 truncate">{job.filename}</h4>
                        <Badge className={getStatusColor(job.status)}>
                          {job.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-400 mb-2">{job.contentType}</p>
                      <p className="text-xs text-slate-500">
                        {formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}
                      </p>
                      {job.progress < 100 && (
                        <div className="mt-2">
                          <div className="w-full bg-slate-700 rounded-full h-1">
                            <div 
                              className="h-1 rounded-full bg-blue-500"
                              style={{ width: `${job.progress}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>

          {/* Analysis Details */}
          <div className="flex-1 p-6 overflow-y-auto">
            {selectedJob ? (
              <div>
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-slate-50">{selectedJob.filename}</h3>
                    <div className="flex items-center space-x-3">
                      <Badge className={getStatusColor(selectedJob.status)}>
                        {selectedJob.status}
                      </Badge>
                      <span className="text-sm text-slate-400">
                        {formatDistanceToNow(new Date(selectedJob.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="bg-slate-800 p-4 rounded-lg">
                      <p className="text-sm text-slate-400">Content Type</p>
                      <p className="text-slate-50 font-medium">{selectedJob.contentType}</p>
                    </div>
                    <div className="bg-slate-800 p-4 rounded-lg">
                      <p className="text-sm text-slate-400">Progress</p>
                      <p className="text-slate-50 font-medium">{selectedJob.progress}%</p>
                    </div>
                    <div className="bg-slate-800 p-4 rounded-lg">
                      <p className="text-sm text-slate-400">Status</p>
                      <p className="text-slate-50 font-medium capitalize">{selectedJob.status}</p>
                    </div>
                  </div>
                </div>

                <Tabs defaultValue="results" className="space-y-4">
                  <TabsList className="bg-slate-800 border-slate-700">
                    <TabsTrigger value="results" className="data-[state=active]:bg-slate-700">Results</TabsTrigger>
                    <TabsTrigger value="details" className="data-[state=active]:bg-slate-700">Details</TabsTrigger>
                    <TabsTrigger value="history" className="data-[state=active]:bg-slate-700">History</TabsTrigger>
                  </TabsList>

                  <TabsContent value="results">
                    {renderAnalysisResults(selectedJob)}
                  </TabsContent>

                  <TabsContent value="details">
                    <Card className="bg-slate-800 border-slate-700">
                      <CardHeader>
                        <CardTitle>Analysis Details</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <label className="text-sm text-slate-400">Job ID</label>
                          <p className="text-slate-50 font-mono text-sm">{selectedJob.id}</p>
                        </div>
                        <div>
                          <label className="text-sm text-slate-400">Created</label>
                          <p className="text-slate-50">{new Date(selectedJob.createdAt).toLocaleString()}</p>
                        </div>
                        {selectedJob.completedAt && (
                          <div>
                            <label className="text-sm text-slate-400">Completed</label>
                            <p className="text-slate-50">{new Date(selectedJob.completedAt).toLocaleString()}</p>
                          </div>
                        )}
                        {selectedJob.error && (
                          <div>
                            <label className="text-sm text-slate-400">Error</label>
                            <p className="text-red-400">{selectedJob.error}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="history">
                    <Card className="bg-slate-800 border-slate-700">
                      <CardHeader>
                        <CardTitle>Processing History</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div className="flex items-center space-x-3">
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            <div>
                              <p className="text-slate-50 text-sm">Analysis started</p>
                              <p className="text-slate-400 text-xs">{new Date(selectedJob.createdAt).toLocaleString()}</p>
                            </div>
                          </div>
                          {selectedJob.status === "completed" && (
                            <div className="flex items-center space-x-3">
                              <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                              <div>
                                <p className="text-slate-50 text-sm">Analysis completed</p>
                                <p className="text-slate-400 text-xs">
                                  {selectedJob.completedAt ? new Date(selectedJob.completedAt).toLocaleString() : "N/A"}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <Eye className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-slate-400 mb-2">Select an analysis</h3>
                  <p className="text-slate-500">Choose an analysis from the list to view detailed results</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}