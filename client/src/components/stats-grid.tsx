import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Newspaper, Heart, Shield, Clock, ArrowUp, ArrowDown, Minus } from "lucide-react";
import type { SystemStats } from "@shared/schema";

export default function StatsGrid() {
  const { data: stats, isLoading } = useQuery<SystemStats>({
    queryKey: ["/api/stats"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="bg-slate-900 border-slate-800">
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-slate-800 rounded mb-2"></div>
                <div className="h-8 bg-slate-800 rounded mb-2"></div>
                <div className="h-4 bg-slate-800 rounded"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-6">
            <p className="text-slate-400">Unable to load statistics</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const statItems = [
    {
      title: "Articles Analyzed",
      value: stats.articlesAnalyzed.toLocaleString(),
      change: "+12% vs last week",
      changeType: "positive" as const,
      icon: Newspaper,
      iconColor: "text-blue-400",
      iconBg: "bg-blue-500/20"
    },
    {
      title: "Sentiment Score",
      value: `${stats.sentimentScore}/10`,
      change: "Neutral trend",
      changeType: "neutral" as const,
      icon: Heart,
      iconColor: "text-emerald-400",
      iconBg: "bg-emerald-500/20"
    },
    {
      title: "Fact Checks",
      value: stats.factChecks.toString(),
      change: "3 flagged",
      changeType: "negative" as const,
      icon: Shield,
      iconColor: "text-amber-400",
      iconBg: "bg-amber-500/20"
    },
    {
      title: "Processing Queue",
      value: stats.queueLength.toString(),
      change: "~8 min remaining",
      changeType: "neutral" as const,
      icon: Clock,
      iconColor: "text-purple-400",
      iconBg: "bg-purple-500/20"
    }
  ];

  const getChangeIcon = (type: "positive" | "negative" | "neutral") => {
    switch (type) {
      case "positive":
        return <ArrowUp className="w-3 h-3 mr-1" />;
      case "negative":
        return <ArrowDown className="w-3 h-3 mr-1" />;
      case "neutral":
        return <Minus className="w-3 h-3 mr-1" />;
    }
  };

  const getChangeColor = (type: "positive" | "negative" | "neutral") => {
    switch (type) {
      case "positive":
        return "text-emerald-400";
      case "negative":
        return "text-red-400";
      case "neutral":
        return "text-amber-400";
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {statItems.map((item, index) => {
        const Icon = item.icon;
        return (
          <Card key={index} className="bg-slate-900 border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-400">{item.title}</p>
                  <p className="text-2xl font-bold text-slate-50 mt-1">{item.value}</p>
                  <p className={`text-sm mt-1 flex items-center ${getChangeColor(item.changeType)}`}>
                    {getChangeIcon(item.changeType)}
                    {item.change}
                  </p>
                </div>
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${item.iconBg}`}>
                  <Icon className={`text-xl ${item.iconColor}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
