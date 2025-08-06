import { useState } from "react";
import Sidebar from "@/components/sidebar";
import StatsGrid from "@/components/stats-grid";
import RecentAnalysis from "@/components/recent-analysis";
import RealTimeMonitoring from "@/components/real-time-monitoring";
import ActiveProcesses from "@/components/active-processes";
import ModelPerformance from "@/components/model-performance";
import QuickAnalysis from "@/components/quick-analysis";
import UploadModal from "@/components/upload-modal";
import { Button } from "@/components/ui/button";
import { Bell, Search, Plus } from "lucide-react";

export default function Dashboard() {
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  return (
    <div className="flex h-screen bg-slate-950 text-slate-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-slate-900 border-b border-slate-800 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-50">Dashboard</h2>
              <p className="text-sm text-slate-400">Real-time newsroom intelligence and content analysis</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                onClick={() => setIsUploadModalOpen(true)}
                className="bg-blue-500 hover:bg-blue-600 text-white"
              >
                <Plus className="w-4 h-4 mr-2" />
                Analyze Content
              </Button>
              <Button variant="outline" size="icon" className="bg-slate-800 hover:bg-slate-700 border-slate-700">
                <Bell className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="icon" className="bg-slate-800 hover:bg-slate-700 border-slate-700">
                <Search className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-950">
          <StatsGrid />
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="lg:col-span-2">
              <RecentAnalysis />
            </div>
            <RealTimeMonitoring />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <ActiveProcesses />
            <ModelPerformance />
          </div>

          <QuickAnalysis onUpload={() => setIsUploadModalOpen(true)} />
        </main>
      </div>

      <UploadModal 
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
      />
    </div>
  );
}
