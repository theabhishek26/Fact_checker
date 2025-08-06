import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, FileText, Image, Video, Mic, File, X, Check, AlertCircle, Cloud } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { AnalysisJob } from "@shared/schema";

interface UploadedFile {
  id: string;
  file: File;
  status: "pending" | "uploading" | "completed" | "error";
  progress: number;
  jobId?: string;
  error?: string;
}

export default function UploadPage() {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: recentJobs } = useQuery<AnalysisJob[]>({
    queryKey: ["/api/analysis/recent"],
    refetchInterval: 5000,
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      const response = await apiRequest("POST", "/api/analysis/upload", formData);
      return response.json();
    },
    onSuccess: (data, file) => {
      setUploadedFiles(prev => 
        prev.map(f => 
          f.file === file 
            ? { ...f, status: "completed", progress: 100, jobId: data.jobId }
            : f
        )
      );
      queryClient.invalidateQueries({ queryKey: ["/api/analysis/recent"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
    },
    onError: (error, file) => {
      setUploadedFiles(prev => 
        prev.map(f => 
          f.file === file 
            ? { ...f, status: "error", error: error instanceof Error ? error.message : "Upload failed" }
            : f
        )
      );
    }
  });

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;

    const newFiles: UploadedFile[] = Array.from(files).map(file => ({
      id: Date.now().toString() + Math.random().toString(),
      file,
      status: "pending",
      progress: 0
    }));

    setUploadedFiles(prev => [...prev, ...newFiles]);

    // Start uploading each file
    Array.from(files).forEach(async (file) => {
      const uploadFile = newFiles.find(f => f.file === file);
      if (!uploadFile) return;

      // Update status to uploading
      setUploadedFiles(prev => 
        prev.map(f => f.id === uploadFile.id ? { ...f, status: "uploading" } : f)
      );

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadedFiles(prev => 
          prev.map(f => {
            if (f.id === uploadFile.id && f.progress < 90) {
              return { ...f, progress: f.progress + 10 };
            }
            return f;
          })
        );
      }, 200);

      try {
        await uploadMutation.mutateAsync(file);
        clearInterval(progressInterval);
      } catch (error) {
        clearInterval(progressInterval);
      }
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const removeFile = (id: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== id));
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return Image;
    if (type.startsWith('video/')) return Video;
    if (type.startsWith('audio/')) return Mic;
    if (type.startsWith('text/')) return FileText;
    return File;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed": return <Check className="w-4 h-4 text-emerald-400" />;
      case "error": return <AlertCircle className="w-4 h-4 text-red-400" />;
      case "uploading": return <Cloud className="w-4 h-4 text-blue-400 animate-pulse" />;
      default: return <Upload className="w-4 h-4 text-slate-400" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const supportedFormats = [
    { type: "Text", extensions: ["TXT", "PDF", "DOCX", "RTF"], icon: FileText, color: "text-blue-400" },
    { type: "Image", extensions: ["JPG", "PNG", "GIF", "WEBP"], icon: Image, color: "text-emerald-400" },
    { type: "Video", extensions: ["MP4", "AVI", "MOV", "WEBM"], icon: Video, color: "text-purple-400" },
    { type: "Audio", extensions: ["MP3", "WAV", "M4A", "OGG"], icon: Mic, color: "text-amber-400" }
  ];

  const stats = {
    totalUploads: uploadedFiles.length,
    completed: uploadedFiles.filter(f => f.status === "completed").length,
    processing: uploadedFiles.filter(f => f.status === "uploading").length,
    failed: uploadedFiles.filter(f => f.status === "error").length
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-50">
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-slate-900 border-b border-slate-800 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-50">Content Upload</h2>
              <p className="text-sm text-slate-400">Upload and manage files for AI analysis</p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge className="bg-blue-500/20 text-blue-400">{stats.totalUploads} Total</Badge>
              <Badge className="bg-emerald-500/20 text-emerald-400">{stats.completed} Completed</Badge>
              {stats.processing > 0 && (
                <Badge className="bg-amber-500/20 text-amber-400">{stats.processing} Processing</Badge>
              )}
              {stats.failed > 0 && (
                <Badge className="bg-red-500/20 text-red-400">{stats.failed} Failed</Badge>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Upload Area */}
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-8">
                <div 
                  className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
                    dragOver 
                      ? "border-blue-500 bg-blue-500/10" 
                      : "border-slate-700 hover:border-slate-600"
                  }`}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                >
                  <Upload className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-slate-50 mb-2">
                    Drop files here or click to upload
                  </h3>
                  <p className="text-slate-400 mb-6">
                    Supports multiple file types for comprehensive analysis
                  </p>
                  
                  <input
                    type="file"
                    multiple
                    className="hidden"
                    id="file-upload"
                    onChange={(e) => handleFileSelect(e.target.files)}
                    accept=".txt,.pdf,.docx,.jpg,.jpeg,.png,.gif,.webp,.mp4,.avi,.mov,.webm,.mp3,.wav,.m4a,.ogg"
                  />
                  <Button asChild className="bg-blue-500 hover:bg-blue-600 text-white">
                    <label htmlFor="file-upload" className="cursor-pointer">
                      Browse Files
                    </label>
                  </Button>
                </div>

                {/* Supported Formats */}
                <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
                  {supportedFormats.map((format) => {
                    const Icon = format.icon;
                    return (
                      <div key={format.type} className="text-center">
                        <div className="w-12 h-12 bg-slate-800 rounded-lg flex items-center justify-center mx-auto mb-2">
                          <Icon className={`w-6 h-6 ${format.color}`} />
                        </div>
                        <h4 className="text-sm font-medium text-slate-50 mb-1">{format.type}</h4>
                        <p className="text-xs text-slate-400">{format.extensions.join(", ")}</p>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Tabs defaultValue="queue" className="space-y-6">
              <TabsList className="bg-slate-800 border-slate-700">
                <TabsTrigger value="queue" className="data-[state=active]:bg-slate-700">
                  Upload Queue ({uploadedFiles.length})
                </TabsTrigger>
                <TabsTrigger value="recent" className="data-[state=active]:bg-slate-700">
                  Recent Analysis
                </TabsTrigger>
              </TabsList>

              <TabsContent value="queue">
                {uploadedFiles.length === 0 ? (
                  <Card className="bg-slate-900 border-slate-800">
                    <CardContent className="flex items-center justify-center h-32">
                      <p className="text-slate-400">No files uploaded yet</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {uploadedFiles.map((uploadFile) => {
                      const Icon = getFileIcon(uploadFile.file.type);
                      return (
                        <Card key={uploadFile.id} className="bg-slate-900 border-slate-800">
                          <CardContent className="p-4">
                            <div className="flex items-center space-x-4">
                              <div className="w-12 h-12 bg-slate-800 rounded-lg flex items-center justify-center flex-shrink-0">
                                <Icon className="w-5 h-5 text-slate-400" />
                              </div>
                              
                              <div className="flex-1 min-w-0">
                                <h4 className="text-sm font-medium text-slate-50 truncate">
                                  {uploadFile.file.name}
                                </h4>
                                <div className="flex items-center space-x-4 mt-1">
                                  <span className="text-xs text-slate-400">
                                    {formatFileSize(uploadFile.file.size)}
                                  </span>
                                  <span className="text-xs text-slate-400">
                                    {uploadFile.file.type || "Unknown type"}
                                  </span>
                                </div>
                                
                                {uploadFile.status === "uploading" && (
                                  <div className="mt-2">
                                    <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                                      <span>Uploading...</span>
                                      <span>{uploadFile.progress}%</span>
                                    </div>
                                    <Progress value={uploadFile.progress} className="h-1" />
                                  </div>
                                )}

                                {uploadFile.error && (
                                  <p className="text-xs text-red-400 mt-1">{uploadFile.error}</p>
                                )}

                                {uploadFile.jobId && (
                                  <p className="text-xs text-slate-500 mt-1 font-mono">
                                    Job ID: {uploadFile.jobId}
                                  </p>
                                )}
                              </div>

                              <div className="flex items-center space-x-2">
                                {getStatusIcon(uploadFile.status)}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeFile(uploadFile.id)}
                                  className="text-slate-400 hover:text-slate-50"
                                >
                                  <X className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="recent">
                {recentJobs ? (
                  <div className="space-y-3">
                    {recentJobs.map((job) => {
                      const Icon = getFileIcon(job.contentType);
                      return (
                        <Card key={job.id} className="bg-slate-900 border-slate-800">
                          <CardContent className="p-4">
                            <div className="flex items-center space-x-4">
                              <div className="w-12 h-12 bg-slate-800 rounded-lg flex items-center justify-center">
                                <Icon className="w-5 h-5 text-slate-400" />
                              </div>
                              
                              <div className="flex-1">
                                <h4 className="text-sm font-medium text-slate-50">{job.filename}</h4>
                                <p className="text-xs text-slate-400 mt-1">{job.contentType}</p>
                                <div className="flex items-center space-x-4 mt-2">
                                  <Badge className={
                                    job.status === "completed" ? "bg-emerald-500/20 text-emerald-400" :
                                    job.status === "processing" ? "bg-blue-500/20 text-blue-400" :
                                    job.status === "failed" ? "bg-red-500/20 text-red-400" :
                                    "bg-amber-500/20 text-amber-400"
                                  }>
                                    {job.status}
                                  </Badge>
                                  <span className="text-xs text-slate-500">
                                    {new Date(job.createdAt).toLocaleString()}
                                  </span>
                                </div>
                              </div>

                              <div className="text-right">
                                <div className="text-sm font-medium text-slate-50">{job.progress}%</div>
                                {job.progress < 100 && (
                                  <div className="w-16 bg-slate-700 rounded-full h-1 mt-1">
                                    <div 
                                      className="h-1 rounded-full bg-blue-500"
                                      style={{ width: `${job.progress}%` }}
                                    />
                                  </div>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                ) : (
                  <Card className="bg-slate-900 border-slate-800">
                    <CardContent className="flex items-center justify-center h-32">
                      <p className="text-slate-400">No recent analysis jobs</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}