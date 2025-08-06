import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Video, Languages, FileText } from "lucide-react";
import { useWebSocket } from "@/hooks/use-websocket";
import { useState, useEffect } from "react";
import type { AnalysisJob } from "@shared/schema";

export default function ActiveProcesses() {
  const [activeJobs, setActiveJobs] = useState<AnalysisJob[]>([]);
  
  const { data: initialJobs } = useQuery<AnalysisJob[]>({
    queryKey: ["/api/analysis/active"],
    refetchInterval: 5000,
  });

  // Update jobs when WebSocket messages arrive
  useWebSocket((data) => {
    if (data.jobId && data.status && data.progress !== undefined) {
      setActiveJobs(prev => 
        prev.map(job => 
          job.id === data.jobId 
            ? { ...job, status: data.status || job.status, progress: data.progress ?? job.progress }
            : job
        )
      );
    }
  });

  useEffect(() => {
    if (initialJobs) {
      setActiveJobs(initialJobs);
    }
  }, [initialJobs]);

  const getIconForContentType = (contentType: string) => {
    if (contentType.startsWith('video/')) return Video;
    if (contentType.startsWith('text/')) return Languages;
    return FileText;
  };

  const getIconColor = (contentType: string) => {
    if (contentType.startsWith('video/')) return { text: "text-blue-400", bg: "bg-blue-500/20" };
    if (contentType.startsWith('text/')) return { text: "text-emerald-400", bg: "bg-emerald-500/20" };
    return { text: "text-purple-400", bg: "bg-purple-500/20" };
  };

  const getProcessDescription = (contentType: string) => {
    if (contentType.startsWith('video/')) return "Object detection, scene understanding";
    if (contentType.startsWith('text/')) return "Multi-language processing";
    if (contentType.startsWith('image/')) return "Document summarization";
    return "Content analysis";
  };

  if (activeJobs.length === 0) {
    return (
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader className="border-b border-slate-800">
          <div className="flex items-center justify-between">
            <CardTitle className="text-slate-50">Active Processes</CardTitle>
            <Badge className="bg-slate-700 text-slate-300">0 Running</Badge>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <p className="text-slate-400 text-center">No active processes</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-slate-900 border-slate-800">
      <CardHeader className="border-b border-slate-800">
        <div className="flex items-center justify-between">
          <CardTitle className="text-slate-50">Active Processes</CardTitle>
          <Badge className="bg-blue-500/20 text-blue-400">
            {activeJobs.length} Running
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        {activeJobs.map((job) => {
          const Icon = getIconForContentType(job.contentType);
          const colors = getIconColor(job.contentType);
          
          return (
            <div key={job.id} className="flex items-center space-x-4 p-4 bg-slate-800/50 rounded-lg">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colors.bg}`}>
                <Icon className={`text-sm ${colors.text}`} />
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-medium text-slate-50">{job.filename}</h4>
                <p className="text-xs text-slate-400">{getProcessDescription(job.contentType)}</p>
                <div className="mt-2">
                  <Progress value={job.progress} className="h-1.5" />
                </div>
              </div>
              <span className="text-xs text-slate-400">{job.progress}%</span>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
