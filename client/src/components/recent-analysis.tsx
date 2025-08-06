import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Image, Mic, FileText } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { AnalysisJob } from "@shared/schema";

export default function RecentAnalysis() {
  const { data: jobs, isLoading } = useQuery<AnalysisJob[]>({
    queryKey: ["/api/analysis/recent"],
    refetchInterval: 10000, // Refresh every 10 seconds
  });

  if (isLoading) {
    return (
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader className="border-b border-slate-800">
          <CardTitle className="text-slate-50">Recent Analysis</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse flex items-start space-x-4 p-4">
                <div className="w-12 h-12 bg-slate-800 rounded-lg"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-slate-800 rounded w-3/4"></div>
                  <div className="h-3 bg-slate-800 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!jobs || jobs.length === 0) {
    return (
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader className="border-b border-slate-800">
          <div className="flex items-center justify-between">
            <CardTitle className="text-slate-50">Recent Analysis</CardTitle>
            <Button variant="ghost" size="sm" className="text-blue-400 hover:text-blue-300">
              View All
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <p className="text-slate-400 text-center">No analysis jobs found</p>
        </CardContent>
      </Card>
    );
  }

  const getIconForContentType = (contentType: string) => {
    if (contentType.startsWith('image/')) return Image;
    if (contentType.startsWith('audio/')) return Mic;
    return FileText;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30">High Confidence</Badge>;
      case "processing":
        return <Badge className="bg-blue-500/20 text-blue-400 hover:bg-blue-500/30">Processing</Badge>;
      case "failed":
        return <Badge className="bg-red-500/20 text-red-400 hover:bg-red-500/30">Failed</Badge>;
      default:
        return <Badge className="bg-amber-500/20 text-amber-400 hover:bg-amber-500/30">Pending</Badge>;
    }
  };

  return (
    <Card className="bg-slate-900 border-slate-800">
      <CardHeader className="border-b border-slate-800">
        <div className="flex items-center justify-between">
          <CardTitle className="text-slate-50">Recent Analysis</CardTitle>
          <Button variant="ghost" size="sm" className="text-blue-400 hover:text-blue-300">
            View All
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        {jobs.map((job) => {
          const Icon = getIconForContentType(job.contentType);
          const timeAgo = formatDistanceToNow(new Date(job.createdAt), { addSuffix: true });
          
          return (
            <div 
              key={job.id} 
              className="flex items-start space-x-4 p-4 rounded-lg hover:bg-slate-800/50 transition-colors cursor-pointer"
            >
              <div className="w-12 h-12 bg-slate-800 rounded-lg flex items-center justify-center flex-shrink-0">
                <Icon className="w-5 h-5 text-slate-400" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-slate-50 truncate">
                  {job.filename}
                </h4>
                <p className="text-xs text-slate-400 mt-1">
                  {job.contentType} • Analysis in progress
                </p>
                <div className="flex items-center space-x-4 mt-2">
                  {getStatusBadge(job.status)}
                  <span className="text-xs text-slate-500">{timeAgo}</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-slate-50">{job.progress}%</div>
                <div className="text-xs text-slate-400">Progress</div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
