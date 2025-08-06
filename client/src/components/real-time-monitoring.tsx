import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface TrendingTopic {
  topic: string;
  change: number;
}

export default function RealTimeMonitoring() {
  const { data: trendingTopics } = useQuery<TrendingTopic[]>({
    queryKey: ["/api/trending"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Simulated sentiment data - in a real app this would come from API
  const sentimentData = [
    { label: "Positive", percentage: 34, color: "bg-emerald-500" },
    { label: "Neutral", percentage: 51, color: "bg-amber-500" },
    { label: "Negative", percentage: 15, color: "bg-red-500" },
  ];

  const getChangeColor = (change: number) => {
    if (change > 15) return "bg-emerald-500/20 text-emerald-400";
    if (change > 10) return "bg-blue-500/20 text-blue-400";
    if (change > 5) return "bg-amber-500/20 text-amber-400";
    return "bg-purple-500/20 text-purple-400";
  };

  return (
    <Card className="bg-slate-900 border-slate-800">
      <CardHeader className="border-b border-slate-800">
        <CardTitle className="text-slate-50">Real-Time Monitoring</CardTitle>
        <p className="text-sm text-slate-400">Live news sentiment tracking</p>
      </CardHeader>
      <CardContent className="p-6">
        {/* Sentiment Chart */}
        <div className="space-y-4">
          {sentimentData.map((item) => (
            <div key={item.label}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-slate-400">{item.label}</span>
                <span className={`text-sm font-medium ${
                  item.label === "Positive" ? "text-emerald-400" :
                  item.label === "Neutral" ? "text-amber-400" : "text-red-400"
                }`}>
                  {item.percentage}%
                </span>
              </div>
              <Progress value={item.percentage} className="h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-300 ${item.color}`}
                  style={{ width: `${item.percentage}%` }}
                />
              </Progress>
            </div>
          ))}
        </div>

        {/* Trending Topics */}
        <div className="mt-8">
          <h4 className="text-sm font-semibold text-slate-50 mb-4">Trending Topics</h4>
          <div className="space-y-3">
            {trendingTopics ? trendingTopics.map((topic) => (
              <div key={topic.topic} className="flex items-center justify-between">
                <span className="text-sm text-slate-300">{topic.topic}</span>
                <Badge className={getChangeColor(topic.change)}>
                  +{topic.change}%
                </Badge>
              </div>
            )) : (
              <div className="space-y-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="flex items-center justify-between animate-pulse">
                    <div className="h-4 bg-slate-800 rounded w-24"></div>
                    <div className="h-6 bg-slate-800 rounded w-12"></div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
