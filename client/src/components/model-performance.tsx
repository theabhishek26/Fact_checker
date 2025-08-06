import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ModelPerformance {
  name: string;
  accuracy: number;
  status: string;
}

export default function ModelPerformance() {
  const { data: models, isLoading } = useQuery<ModelPerformance[]>({
    queryKey: ["/api/models/performance"],
    refetchInterval: 60000, // Refresh every minute
  });

  if (isLoading) {
    return (
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader className="border-b border-slate-800">
          <CardTitle className="text-slate-50">AI Model Performance</CardTitle>
          <p className="text-sm text-slate-400">HuggingFace models status</p>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse p-3 bg-slate-800/30 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-slate-700 rounded-full"></div>
                    <div className="h-4 bg-slate-700 rounded w-32"></div>
                  </div>
                  <div className="h-4 bg-slate-700 rounded w-12"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!models) {
    return (
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader className="border-b border-slate-800">
          <CardTitle className="text-slate-50">AI Model Performance</CardTitle>
          <p className="text-sm text-slate-400">HuggingFace models status</p>
        </CardHeader>
        <CardContent className="p-6">
          <p className="text-slate-400">Unable to load model performance data</p>
        </CardContent>
      </Card>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "operational":
        return "bg-emerald-500";
      case "degraded":
        return "bg-amber-500";
      case "down":
        return "bg-red-500";
      default:
        return "bg-slate-500";
    }
  };

  const getAccuracyColor = (accuracy: number) => {
    if (accuracy >= 95) return "text-emerald-400";
    if (accuracy >= 85) return "text-amber-400";
    return "text-red-400";
  };

  return (
    <Card className="bg-slate-900 border-slate-800">
      <CardHeader className="border-b border-slate-800">
        <CardTitle className="text-slate-50">AI Model Performance</CardTitle>
        <p className="text-sm text-slate-400">HuggingFace models status</p>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        {models.map((model, index) => (
          <div key={index} className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className={`w-2 h-2 rounded-full ${getStatusColor(model.status)}`}></div>
              <span className="text-sm text-slate-50">{model.name}</span>
            </div>
            <div className="text-right">
              <div className={`text-sm font-medium ${getAccuracyColor(model.accuracy)}`}>
                {model.accuracy}%
              </div>
              <div className="text-xs text-slate-400">
                {model.status === "degraded" ? "Degraded" : "Accuracy"}
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
