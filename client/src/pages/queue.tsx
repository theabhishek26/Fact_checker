import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Clock, Play, Pause, Square, Search, Filter, MoreHorizontal, AlertCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useWebSocket } from "@/hooks/use-websocket";
import { useEffect } from "react";
import type { AnalysisJob } from "@shared/schema";

export default function ProcessingQueue() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [queueJobs, setQueueJobs] = useState<AnalysisJob[]>([]);

  const { data: activeJobs, isLoading: activeLoading } = useQuery<AnalysisJob[]>({
    queryKey: ["/api/analysis/active"],
    refetchInterval: 2000,
  });

  const { data: recentJobs, isLoading: recentLoading } = useQuery<AnalysisJob[]>({
    queryKey: ["/api/analysis/recent"],
    refetchInterval: 5000,
  });

  // Update queue jobs when WebSocket messages arrive
  useWebSocket((data) => {
    if (data.jobId && data.status && data.progress !== undefined) {
      setQueueJobs(prev => 
        prev.map(job => 
          job.id === data.jobId 
            ? { ...job, status: data.status || job.status, progress: data.progress ?? job.progress }
            : job
        )
      );
    }
  });

  useEffect(() => {
    if (activeJobs) {
      setQueueJobs(activeJobs);
    }
  }, [activeJobs]);

  const allJobs = [...(queueJobs || []), ...(recentJobs || [])];
  
  const filteredJobs = allJobs.filter(job => {
    const matchesSearch = job.filename.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.contentType.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || job.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Remove duplicates based on job ID
  const uniqueJobs = filteredJobs.reduce((acc, job) => {
    if (!acc.find(j => j.id === job.id)) {
      acc.push(job);
    }
    return acc;
  }, [] as AnalysisJob[]);

  const stats = {
    total: uniqueJobs.length,
    pending: uniqueJobs.filter(j => j.status === "pending").length,
    processing: uniqueJobs.filter(j => j.status === "processing").length,
    completed: uniqueJobs.filter(j => j.status === "completed").length,
    failed: uniqueJobs.filter(j => j.status === "failed").length,
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "processing": return <Play className="w-4 h-4 text-blue-400" />;
      case "pending": return <Clock className="w-4 h-4 text-amber-400" />;
      case "completed": return <Square className="w-4 h-4 text-emerald-400" />;
      case "failed": return <AlertCircle className="w-4 h-4 text-red-400" />;
      default: return <Pause className="w-4 h-4 text-slate-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "processing": return "bg-blue-500/20 text-blue-400";
      case "pending": return "bg-amber-500/20 text-amber-400";
      case "completed": return "bg-emerald-500/20 text-emerald-400";
      case "failed": return "bg-red-500/20 text-red-400";
      default: return "bg-slate-500/20 text-slate-400";
    }
  };

  const getEstimatedTime = (job: AnalysisJob) => {
    if (job.status === "completed") return "Completed";
    if (job.status === "failed") return "Failed";
    
    const baseTime = 3; // 3 minutes base
    const multipliers = {
      'text/': 1,
      'image/': 1.5,
      'video/': 3,
      'audio/': 2,
    };
    
    const multiplier = Object.entries(multipliers).find(([type]) => 
      job.contentType.startsWith(type)
    )?.[1] || 1;
    
    const estimatedMinutes = Math.ceil(baseTime * multiplier);
    const remaining = Math.max(1, estimatedMinutes - Math.floor((100 - job.progress) / 10));
    
    return `~${remaining} min`;
  };

  const getPriorityLevel = (job: AnalysisJob) => {
    const now = new Date().getTime();
    const created = new Date(job.createdAt).getTime();
    const hoursWaiting = (now - created) / (1000 * 60 * 60);
    
    if (hoursWaiting > 4) return { level: "High", color: "text-red-400" };
    if (hoursWaiting > 2) return { level: "Medium", color: "text-amber-400" };
    return { level: "Normal", color: "text-slate-400" };
  };

  if (activeLoading && recentLoading) {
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
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-slate-800 rounded"></div>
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
              <h2 className="text-2xl font-bold text-slate-50">Processing Queue</h2>
              <p className="text-sm text-slate-400">Monitor and manage AI analysis tasks</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <Input
                  placeholder="Search jobs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-slate-800 border-slate-700 text-slate-50 w-64"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="bg-slate-800 border-slate-700 w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-slate-50">{stats.total}</div>
                <div className="text-sm text-slate-400">Total Jobs</div>
              </CardContent>
            </Card>
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-amber-400">{stats.pending}</div>
                <div className="text-sm text-slate-400">Pending</div>
              </CardContent>
            </Card>
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-400">{stats.processing}</div>
                <div className="text-sm text-slate-400">Processing</div>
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
          </div>

          <Tabs defaultValue="active" className="space-y-6">
            <TabsList className="bg-slate-800 border-slate-700">
              <TabsTrigger value="active" className="data-[state=active]:bg-slate-700">
                Active Queue ({stats.pending + stats.processing})
              </TabsTrigger>
              <TabsTrigger value="all" className="data-[state=active]:bg-slate-700">
                All Jobs ({stats.total})
              </TabsTrigger>
              <TabsTrigger value="completed" className="data-[state=active]:bg-slate-700">
                Completed ({stats.completed})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="active">
              <div className="space-y-4">
                {uniqueJobs.filter(j => j.status === "pending" || j.status === "processing").length === 0 ? (
                  <Card className="bg-slate-900 border-slate-800">
                    <CardContent className="flex items-center justify-center h-32">
                      <p className="text-slate-400">No active jobs in queue</p>
                    </CardContent>
                  </Card>
                ) : (
                  uniqueJobs
                    .filter(job => job.status === "pending" || job.status === "processing")
                    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
                    .map((job) => {
                      const priority = getPriorityLevel(job);
                      return (
                        <Card key={job.id} className="bg-slate-900 border-slate-800">
                          <CardContent className="p-4">
                            <div className="flex items-center space-x-4">
                              <div className="w-12 h-12 bg-slate-800 rounded-lg flex items-center justify-center">
                                {getStatusIcon(job.status)}
                              </div>
                              
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center space-x-2 mb-1">
                                  <h4 className="text-sm font-medium text-slate-50 truncate">{job.filename}</h4>
                                  <Badge className={getStatusColor(job.status)}>{job.status}</Badge>
                                </div>
                                
                                <div className="flex items-center space-x-4 text-xs text-slate-400 mb-2">
                                  <span>{job.contentType}</span>
                                  <span>•</span>
                                  <span>Priority: <span className={priority.color}>{priority.level}</span></span>
                                  <span>•</span>
                                  <span>{formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}</span>
                                </div>

                                {job.status === "processing" && (
                                  <div className="space-y-1">
                                    <div className="flex items-center justify-between text-xs">
                                      <span className="text-slate-400">Progress</span>
                                      <span className="text-slate-400">{job.progress}%</span>
                                    </div>
                                    <Progress value={job.progress} className="h-1.5" />
                                  </div>
                                )}
                              </div>

                              <div className="text-right">
                                <div className="text-sm font-medium text-slate-50">
                                  {getEstimatedTime(job)}
                                </div>
                                <div className="text-xs text-slate-400">Est. time</div>
                              </div>

                              <Button variant="ghost" size="sm" className="text-slate-400">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </div>

                            {job.error && (
                              <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                                <div className="flex items-center space-x-2">
                                  <AlertCircle className="w-4 h-4 text-red-400" />
                                  <span className="text-sm text-red-400">Error: {job.error}</span>
                                </div>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      );
                    })
                )}
              </div>
            </TabsContent>

            <TabsContent value="all">
              <div className="space-y-4">
                {uniqueJobs.length === 0 ? (
                  <Card className="bg-slate-900 border-slate-800">
                    <CardContent className="flex items-center justify-center h-32">
                      <p className="text-slate-400">No jobs found</p>
                    </CardContent>
                  </Card>
                ) : (
                  uniqueJobs
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .map((job) => (
                      <Card key={job.id} className="bg-slate-900 border-slate-800">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center">
                                {getStatusIcon(job.status)}
                              </div>
                              <div>
                                <h4 className="text-sm font-medium text-slate-50">{job.filename}</h4>
                                <div className="flex items-center space-x-4 text-xs text-slate-400 mt-1">
                                  <span>{job.contentType}</span>
                                  <span>{formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}</span>
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-4">
                              <Badge className={getStatusColor(job.status)}>{job.status}</Badge>
                              <div className="text-right">
                                <div className="text-sm text-slate-50">{job.progress}%</div>
                                <div className="w-16 bg-slate-700 rounded-full h-1 mt-1">
                                  <div 
                                    className="h-1 rounded-full bg-blue-500"
                                    style={{ width: `${job.progress}%` }}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                )}
              </div>
            </TabsContent>

            <TabsContent value="completed">
              <div className="space-y-4">
                {uniqueJobs.filter(j => j.status === "completed").length === 0 ? (
                  <Card className="bg-slate-900 border-slate-800">
                    <CardContent className="flex items-center justify-center h-32">
                      <p className="text-slate-400">No completed jobs</p>
                    </CardContent>
                  </Card>
                ) : (
                  uniqueJobs
                    .filter(job => job.status === "completed")
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .map((job) => (
                      <Card key={job.id} className="bg-slate-900 border-slate-800">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                                <Square className="w-4 h-4 text-emerald-400" />
                              </div>
                              <div>
                                <h4 className="text-sm font-medium text-slate-50">{job.filename}</h4>
                                <div className="flex items-center space-x-4 text-xs text-slate-400 mt-1">
                                  <span>{job.contentType}</span>
                                  <span>Completed {formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}</span>
                                  {job.completedAt && (
                                    <>
                                      <span>•</span>
                                      <span>Duration: {Math.round((new Date(job.completedAt).getTime() - new Date(job.createdAt).getTime()) / (1000 * 60))} min</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-4">
                              <Badge className="bg-emerald-500/20 text-emerald-400">Completed</Badge>
                              <Button variant="outline" size="sm" className="border-slate-700 text-slate-300">
                                View Results
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                )}
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}