import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CloudUpload, FileText, Image, Video, Mic, FileType } from "lucide-react";

interface QuickAnalysisProps {
  onUpload: () => void;
}

export default function QuickAnalysis({ onUpload }: QuickAnalysisProps) {
  const fileTypes = [
    { icon: FileText, label: "TXT", description: "Text documents" },
    { icon: Image, label: "JPG/PNG", description: "Images" },
    { icon: Video, label: "MP4", description: "Videos" },
    { icon: Mic, label: "MP3", description: "Audio files" },
    { icon: FileType, label: "PDF", description: "Documents" },
  ];

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      onUpload();
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <Card className="bg-slate-900 border-slate-800 mb-8">
      <CardHeader className="border-b border-slate-800">
        <CardTitle className="text-slate-50">Quick Analysis</CardTitle>
        <p className="text-sm text-slate-400">Drag & drop content for instant AI analysis</p>
      </CardHeader>
      <CardContent className="p-6">
        <div 
          className="border-2 border-dashed border-slate-700 rounded-lg p-8 text-center hover:border-slate-600 transition-colors cursor-pointer"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onClick={onUpload}
        >
          <div className="w-16 h-16 bg-slate-800 rounded-lg flex items-center justify-center mx-auto mb-4">
            <CloudUpload className="text-slate-400 text-2xl" />
          </div>
          <h4 className="text-lg font-medium text-slate-50 mb-2">Drop files here to analyze</h4>
          <p className="text-sm text-slate-400 mb-4">Supports text, images, audio, video, and documents</p>
          
          <div className="flex items-center justify-center space-x-4 text-xs text-slate-500 mb-4">
            {fileTypes.map((type) => {
              const Icon = type.icon;
              return (
                <span key={type.label} className="flex items-center">
                  <Icon className="w-3 h-3 mr-1" />
                  {type.label}
                </span>
              );
            })}
          </div>
          
          <Button 
            onClick={onUpload}
            className="bg-blue-500 hover:bg-blue-600 text-white"
          >
            Browse Files
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
