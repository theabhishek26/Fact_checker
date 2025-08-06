import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { History, Search, Calendar as CalendarIcon, Download, Eye, Filter, TrendingUp, FileText } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { AnalysisJob } from "@shared/schema";

export default function HistoryPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [contentTypeFilter, setContentTypeFilter] = useState("all");
  const [dateRange, setDateRange] = useState("all");
  const [customDateRange, setCustomDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined,
  });

  const { data: allJobs, isLoading } = useQuery<AnalysisJob[]>({
    queryKey: ["/api/analysis/history"],
    refetchInterval: 10000,
  });

  // Mock historical data
  const mockHistoricalJobs: AnalysisJob[] = [
    {
      id: "hist-1",
      filename: "economic-report-q4.pdf",
      contentType: "application/pdf",
      status: "completed",
      progress: 100,
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      completedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000 + 5 * 60 * 1000).toISOString(),
      results: {
        sentiment: { label: "NEUTRAL", confidence: 0.78 },
        classification: { label: "Financial Report", confidence: 0.94 },
        bias: { bias_detected: false, confidence: 0.82, analysis: "No significant bias detected" }
      }
    },
    {
      id: "hist-2", 
      filename: "breaking-news-video.mp4",
      contentType: "video/mp4",
      status: "completed",
      progress: 100,
      createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
      completedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000 + 12 * 60 * 1000).toISOString(),
      results: {
        sentiment: { label: "NEGATIVE", confidence: 0.86 },
        classification: { label: "Breaking News", confidence: 0.92 }
      }
    },
    {
      id: "hist-3",
      filename: "climate-change-article.txt",
      contentType: "text/plain",
      status: "completed",
      progress: 100,
      createdAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
      completedAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000 + 3 * 60 * 1000).toISOString(),
      results: {
        sentiment: { label: "NEGATIVE", confidence: 0.75 },
        classification: { label: "Environmental", confidence: 0.89 },
        bias: { bias_detected: true, confidence: 0.67, analysis: "Slight environmental advocacy bias detected" },
        summarization: { summary: "Article discusses urgent need for climate action", confidence: 0.83 }
      }
    }
  ];

  const jobs = [...(allJobs || []), ...mockHistoricalJobs];

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.filename.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.contentType.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || job.status === statusFilter;
    const matchesContentType = contentTypeFilter === "all" || 
                               job.contentType.startsWith(contentTypeFilter);

    let matchesDate = true;
    if (dateRange !== "all") {
      const jobDate = new Date(job.createdAt);
      const now = new Date();
      
      switch (dateRange) {
        case "today":
          matchesDate = jobDate.toDateString() === now.toDateString();
          break;
        case "week":
          const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
          const weekEnd = new Date(weekStart.getTime() + 6 * 24 * 60 * 60 * 1000);
          matchesDate = jobDate >= weekStart && jobDate <= weekEnd;
          break;
        case "month":
          const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
          const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
          matchesDate = jobDate >= monthStart && jobDate <= monthEnd;
          break;
        case "custom":
          if (customDateRange.from && customDateRange.to) {
            matchesDate = jobDate >= customDateRange.from && jobDate <= customDateRange.to;
          }
          break;
      }
    }

    return matchesSearch && matchesStatus && matchesContentType && matchesDate;
  });

  // Remove duplicates
  const uniqueJobs = filteredJobs.reduce((acc, job) => {
    if (!acc.find(j => j.id === job.id)) {
      acc.push(job);
    }
    return acc;
  }, [] as AnalysisJob[]);

  const stats = {
    total: uniqueJobs.length,
    completed: uniqueJobs.filter(j => j.status === "completed").length,
    failed: uniqueJobs.filter(j => j.status === "failed").length,
    avgProcessingTime: 4.2, // minutes
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-emerald-500/20 text-emerald-400";
      case "failed": return "bg-red-500/20 text-red-400";
      case "processing": return "bg-blue-500/20 text-blue-400";
      default: return "bg-amber-500/20 text-amber-400";
    }
  };

  const getContentTypeIcon = (contentType: string) => {
    if (contentType.startsWith('image/')) return '🖼️';
    if (contentType.startsWith('video/')) return '🎥';
    if (contentType.startsWith('audio/')) return '🎵';
    if (contentType.includes('pdf')) return '📄';
    return '📝';
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment?.toUpperCase()) {
      case "POSITIVE": return "text-emerald-400";
      case "NEGATIVE": return "text-red-400";
      case "NEUTRAL": return "text-slate-400";
      default: return "text-slate-400";
    }
  };

  const exportHistory = () => {
    const csv = [
      ['Filename', 'Content Type', 'Status', 'Created', 'Completed', 'Sentiment', 'Classification'].join(','),
      ...uniqueJobs.map(job => [
        job.filename,
        job.contentType,
        job.status,
        job.createdAt,
        job.completedAt || '',
        job.results?.sentiment?.label || '',
        job.results?.classification?.label || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'analysis-history.csv';
    a.click();
    URL.revokeObjectURL(url);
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
            <div className="space-y-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-24 bg-slate-800 rounded"></div>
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
              <h2 className="text-2xl font-bold text-slate-50">Analysis History</h2>
              <p className="text-sm text-slate-400">Browse and analyze your content processing history</p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge className="bg-emerald-500/20 text-emerald-400">
                {stats.completed} Completed
              </Badge>
              <Badge className="bg-slate-500/20 text-slate-400">
                Avg: {stats.avgProcessingTime}min
              </Badge>
              <Button 
                onClick={exportHistory} 
                variant="outline" 
                className="bg-slate-800 hover:bg-slate-700 border-slate-700"
              >
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">
          {/* Filters */}
          <div className="mb-6 bg-slate-900 p-4 rounded-lg border border-slate-800">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <Input
                  placeholder="Search files..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-slate-800 border-slate-700 text-slate-50"
                />
              </div>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="bg-slate-800 border-slate-700">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                </SelectContent>
              </Select>

              <Select value={contentTypeFilter} onValueChange={setContentTypeFilter}>
                <SelectTrigger className="bg-slate-800 border-slate-700">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="text/">Text</SelectItem>
                  <SelectItem value="image/">Images</SelectItem>
                  <SelectItem value="video/">Videos</SelectItem>
                  <SelectItem value="audio/">Audio</SelectItem>
                </SelectContent>
              </Select>

              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="bg-slate-800 border-slate-700">
                  <SelectValue placeholder="All Dates" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="all">All Dates</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                  <SelectItem value="custom">Custom Range</SelectItem>
                </SelectContent>
              </Select>

              {dateRange === "custom" && (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="bg-slate-800 border-slate-700 text-slate-300">
                      <CalendarIcon className="w-4 h-4 mr-2" />
                      {customDateRange?.from ? (
                        customDateRange.to ? (
                          <>
                            {customDateRange.from.toLocaleDateString()} -{" "}
                            {customDateRange.to.toLocaleDateString()}
                          </>
                        ) : (
                          customDateRange.from.toLocaleDateString()
                        )
                      ) : (
                        "Pick a date"
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-slate-800 border-slate-700" align="start">
                    <Calendar
                      mode="range"
                      selected={customDateRange}
                      onSelect={setCustomDateRange}
                      numberOfMonths={2}
                    />
                  </PopoverContent>
                </Popover>
              )}
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-slate-50">{stats.total}</div>
                <div className="text-sm text-slate-400">Total Files</div>
              </CardContent>
            </Card>
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-emerald-400">{stats.completed}</div>
                <div className="text-sm text-slate-400">Completed</div>
              </CardContent>
            </Card>
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-red-400">{stats.failed}</div>
                <div className="text-sm text-slate-400">Failed</div>
              </CardContent>
            </Card>
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-400">{stats.avgProcessingTime}</div>
                <div className="text-sm text-slate-400">Avg Time (min)</div>
              </CardContent>
            </Card>
          </div>

          {/* History List */}
          <div className="space-y-4">
            {uniqueJobs.length === 0 ? (
              <Card className="bg-slate-900 border-slate-800">
                <CardContent className="flex items-center justify-center h-32">
                  <div className="text-center">
                    <History className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                    <p className="text-slate-400">No analysis history found</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              uniqueJobs
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .map((job) => (
                  <Card key={job.id} className="bg-slate-900 border-slate-800 hover:bg-slate-800/50 transition-colors">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-4 flex-1">
                          <div className="text-2xl">{getContentTypeIcon(job.contentType)}</div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-3 mb-2">
                              <h4 className="text-lg font-medium text-slate-50 truncate">{job.filename}</h4>
                              <Badge className={getStatusColor(job.status)}>{job.status}</Badge>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                              <div>
                                <span className="text-slate-400">Content Type:</span>
                                <p className="text-slate-300">{job.contentType}</p>
                              </div>
                              <div>
                                <span className="text-slate-400">Created:</span>
                                <p className="text-slate-300">{formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}</p>
                              </div>
                              {job.completedAt && (
                                <div>
                                  <span className="text-slate-400">Duration:</span>
                                  <p className="text-slate-300">
                                    {Math.round((new Date(job.completedAt).getTime() - new Date(job.createdAt).getTime()) / (1000 * 60))} min
                                  </p>
                                </div>
                              )}
                              {job.results?.sentiment && (
                                <div>
                                  <span className="text-slate-400">Sentiment:</span>
                                  <p className={getSentimentColor(job.results.sentiment.label)}>
                                    {job.results.sentiment.label}
                                  </p>
                                </div>
                              )}
                            </div>

                            {job.results && (
                              <div className="mt-4 p-3 bg-slate-800 rounded-lg">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                                  {job.results.classification && (
                                    <div>
                                      <span className="text-slate-400">Category:</span>
                                      <p className="text-slate-300">{job.results.classification.label}</p>
                                    </div>
                                  )}
                                  {job.results.bias && (
                                    <div>
                                      <span className="text-slate-400">Bias:</span>
                                      <p className={job.results.bias.bias_detected ? "text-red-400" : "text-emerald-400"}>
                                        {job.results.bias.bias_detected ? "Detected" : "None"}
                                      </p>
                                    </div>
                                  )}
                                  {job.results.summarization && (
                                    <div>
                                      <span className="text-slate-400">Summary:</span>
                                      <p className="text-slate-300 truncate">{job.results.summarization.summary}</p>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}

                            {job.error && (
                              <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                                <p className="text-red-400 text-sm">{job.error}</p>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex space-x-2 ml-4">
                          <Button variant="ghost" size="sm" className="text-slate-400 hover:text-slate-50">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="text-slate-400 hover:text-slate-50">
                            <FileText className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
            )}
          </div>

          {uniqueJobs.length > 0 && (
            <div className="mt-8 text-center">
              <Button variant="outline" className="bg-slate-800 hover:bg-slate-700 border-slate-700">
                Load More History
              </Button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}