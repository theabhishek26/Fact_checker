import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Globe, Languages, Volume2, Download, Copy, ArrowRightLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface TranslationResult {
  id: string;
  originalText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  confidence: number;
  detectedLanguage?: string;
  createdAt: string;
}

interface LanguageAnalysisResult {
  language: string;
  confidence: number;
  script: string;
  region?: string;
}

export default function MultiLanguage() {
  const [inputText, setInputText] = useState("");
  const [sourceLang, setSourceLang] = useState("auto");
  const [targetLang, setTargetLang] = useState("en");
  const [activeTab, setActiveTab] = useState("translate");
  const { toast } = useToast();

  const languages = [
    { code: "auto", name: "Auto-detect", flag: "🌍" },
    { code: "en", name: "English", flag: "🇺🇸" },
    { code: "es", name: "Spanish", flag: "🇪🇸" },
    { code: "fr", name: "French", flag: "🇫🇷" },
    { code: "de", name: "German", flag: "🇩🇪" },
    { code: "it", name: "Italian", flag: "🇮🇹" },
    { code: "pt", name: "Portuguese", flag: "🇵🇹" },
    { code: "ru", name: "Russian", flag: "🇷🇺" },
    { code: "zh", name: "Chinese", flag: "🇨🇳" },
    { code: "ja", name: "Japanese", flag: "🇯🇵" },
    { code: "ko", name: "Korean", flag: "🇰🇷" },
    { code: "ar", name: "Arabic", flag: "🇸🇦" },
    { code: "hi", name: "Hindi", flag: "🇮🇳" },
    { code: "tr", name: "Turkish", flag: "🇹🇷" },
    { code: "pl", name: "Polish", flag: "🇵🇱" },
    { code: "nl", name: "Dutch", flag: "🇳🇱" },
  ];

  const [translationHistory, setTranslationHistory] = useState<TranslationResult[]>([
    {
      id: "1",
      originalText: "Breaking: New climate policy announced by government officials",
      translatedText: "Noticia de última hora: Nueva política climática anunciada por funcionarios gubernamentales",
      sourceLang: "en",
      targetLang: "es",
      confidence: 0.94,
      detectedLanguage: "English",
      createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString()
    },
    {
      id: "2",
      originalText: "Les nouvelles technologies transforment le secteur médiatique",
      translatedText: "New technologies are transforming the media sector",
      sourceLang: "fr",
      targetLang: "en",
      confidence: 0.91,
      detectedLanguage: "French",
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
    }
  ]);

  const [currentTranslation, setCurrentTranslation] = useState<TranslationResult | null>(null);

  const translateMutation = useMutation({
    mutationFn: async ({ text, source, target }: { text: string; source: string; target: string }) => {
      // Simulate translation API call
      return new Promise<TranslationResult>((resolve) => {
        setTimeout(() => {
          const mockTranslations: Record<string, string> = {
            "Hello world": "Hola mundo",
            "How are you?": "¿Cómo estás?",
            "Good morning": "Buenos días",
            "Thank you": "Gracias",
            "Climate change is a global issue": "El cambio climático es un problema global",
            "Breaking news from international markets": "Noticias de última hora de los mercados internacionales"
          };

          const translated = mockTranslations[text] || `[Translated from ${source} to ${target}]: ${text}`;
          
          const result: TranslationResult = {
            id: Date.now().toString(),
            originalText: text,
            translatedText: translated,
            sourceLang: source,
            targetLang: target,
            confidence: 0.85 + Math.random() * 0.14,
            detectedLanguage: source === "auto" ? "English" : undefined,
            createdAt: new Date().toISOString()
          };
          resolve(result);
        }, 1500);
      });
    },
    onSuccess: (data) => {
      setCurrentTranslation(data);
      setTranslationHistory(prev => [data, ...prev]);
      toast({
        title: "Translation Complete",
        description: `Text successfully translated to ${languages.find(l => l.code === data.targetLang)?.name}`,
      });
    },
    onError: () => {
      toast({
        title: "Translation Failed", 
        description: "Unable to translate text. Please try again.",
        variant: "destructive",
      });
    }
  });

  const detectLanguageMutation = useMutation({
    mutationFn: async (text: string): Promise<LanguageAnalysisResult[]> => {
      // Simulate language detection
      return new Promise((resolve) => {
        setTimeout(() => {
          const mockResults: LanguageAnalysisResult[] = [
            { language: "English", confidence: 0.92, script: "Latin", region: "United States" },
            { language: "Spanish", confidence: 0.06, script: "Latin", region: "Spain" },
            { language: "French", confidence: 0.02, script: "Latin", region: "France" }
          ];
          resolve(mockResults);
        }, 1000);
      });
    },
    onSuccess: (data) => {
      toast({
        title: "Language Detected",
        description: `Primary language: ${data[0].language} (${(data[0].confidence * 100).toFixed(1)}% confidence)`,
      });
    }
  });

  const handleTranslate = () => {
    if (!inputText.trim()) {
      toast({
        title: "Enter Text",
        description: "Please enter text to translate.",
        variant: "destructive",
      });
      return;
    }
    translateMutation.mutate({ text: inputText, source: sourceLang, target: targetLang });
  };

  const handleDetectLanguage = () => {
    if (!inputText.trim()) {
      toast({
        title: "Enter Text",
        description: "Please enter text for language detection.",
        variant: "destructive",
      });
      return;
    }
    detectLanguageMutation.mutate(inputText);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: "Text copied to clipboard",
    });
  };

  const swapLanguages = () => {
    if (sourceLang !== "auto") {
      const temp = sourceLang;
      setSourceLang(targetLang);
      setTargetLang(temp);
    }
  };

  const getLanguageFlag = (code: string) => {
    return languages.find(l => l.code === code)?.flag || "🌍";
  };

  const getLanguageName = (code: string) => {
    return languages.find(l => l.code === code)?.name || "Unknown";
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-50">
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-slate-900 border-b border-slate-800 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-50">Multi-Language Processing</h2>
              <p className="text-sm text-slate-400">Real-time translation and language analysis for global news</p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge className="bg-blue-500/20 text-blue-400">
                <Globe className="w-3 h-3 mr-1" />
                16 Languages
              </Badge>
              <Badge className="bg-emerald-500/20 text-emerald-400">
                <Languages className="w-3 h-3 mr-1" />
                Active
              </Badge>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="bg-slate-800 border-slate-700">
              <TabsTrigger value="translate" className="data-[state=active]:bg-slate-700">
                Translation
              </TabsTrigger>
              <TabsTrigger value="detect" className="data-[state=active]:bg-slate-700">
                Language Detection
              </TabsTrigger>
              <TabsTrigger value="history" className="data-[state=active]:bg-slate-700">
                History
              </TabsTrigger>
            </TabsList>

            <TabsContent value="translate">
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* Translation Interface */}
                <div className="space-y-6">
                  <Card className="bg-slate-900 border-slate-800">
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <ArrowRightLeft className="w-5 h-5 mr-2 text-blue-400" />
                        Text Translation
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Language Selection */}
                      <div className="flex items-center space-x-4">
                        <div className="flex-1">
                          <label className="block text-sm font-medium text-slate-300 mb-2">From</label>
                          <Select value={sourceLang} onValueChange={setSourceLang}>
                            <SelectTrigger className="bg-slate-800 border-slate-700">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-800 border-slate-700">
                              {languages.map((lang) => (
                                <SelectItem key={lang.code} value={lang.code}>
                                  <span className="flex items-center">
                                    <span className="mr-2">{lang.flag}</span>
                                    {lang.name}
                                  </span>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={swapLanguages}
                          disabled={sourceLang === "auto"}
                          className="mt-6 p-2"
                        >
                          <ArrowRightLeft className="w-4 h-4" />
                        </Button>

                        <div className="flex-1">
                          <label className="block text-sm font-medium text-slate-300 mb-2">To</label>
                          <Select value={targetLang} onValueChange={setTargetLang}>
                            <SelectTrigger className="bg-slate-800 border-slate-700">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-800 border-slate-700">
                              {languages.filter(l => l.code !== "auto").map((lang) => (
                                <SelectItem key={lang.code} value={lang.code}>
                                  <span className="flex items-center">
                                    <span className="mr-2">{lang.flag}</span>
                                    {lang.name}
                                  </span>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      {/* Input Text */}
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          Enter text to translate:
                        </label>
                        <Textarea
                          placeholder="Type or paste text here..."
                          value={inputText}
                          onChange={(e) => setInputText(e.target.value)}
                          className="min-h-32 bg-slate-800 border-slate-700 text-slate-50 resize-none"
                          disabled={translateMutation.isPending}
                        />
                      </div>

                      {translateMutation.isPending && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-slate-400">Translating...</span>
                            <span className="text-slate-400">AI processing</span>
                          </div>
                          <Progress value={65} className="h-2" />
                        </div>
                      )}

                      <div className="flex space-x-3">
                        <Button 
                          onClick={handleTranslate}
                          disabled={translateMutation.isPending || !inputText.trim()}
                          className="bg-blue-500 hover:bg-blue-600 text-white"
                        >
                          {translateMutation.isPending ? "Translating..." : "Translate"}
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={() => setInputText("")}
                          className="border-slate-700 text-slate-300 hover:bg-slate-800"
                        >
                          Clear
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Translation Result */}
                <div>
                  {currentTranslation ? (
                    <Card className="bg-slate-900 border-slate-800">
                      <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                          <span className="flex items-center">
                            <Languages className="w-5 h-5 mr-2 text-emerald-400" />
                            Translation Result
                          </span>
                          <Badge className="bg-emerald-500/20 text-emerald-400">
                            {(currentTranslation.confidence * 100).toFixed(1)}% confidence
                          </Badge>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-slate-400 flex items-center">
                              {getLanguageFlag(currentTranslation.sourceLang)} {getLanguageName(currentTranslation.sourceLang)}
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => copyToClipboard(currentTranslation.originalText)}
                            >
                              <Copy className="w-3 h-3" />
                            </Button>
                          </div>
                          <div className="p-3 bg-slate-800 rounded-lg">
                            <p className="text-slate-300">{currentTranslation.originalText}</p>
                          </div>
                        </div>

                        <div className="border-t border-slate-700 pt-4">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-slate-400 flex items-center">
                              {getLanguageFlag(currentTranslation.targetLang)} {getLanguageName(currentTranslation.targetLang)}
                            </span>
                            <div className="flex space-x-2">
                              <Button variant="ghost" size="sm">
                                <Volume2 className="w-3 h-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => copyToClipboard(currentTranslation.translatedText)}
                              >
                                <Copy className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg mt-2">
                            <p className="text-slate-50">{currentTranslation.translatedText}</p>
                          </div>
                        </div>

                        <div className="flex justify-between items-center pt-2">
                          <span className="text-xs text-slate-500">
                            {new Date(currentTranslation.createdAt).toLocaleString()}
                          </span>
                          <Button variant="outline" size="sm" className="border-slate-700">
                            <Download className="w-3 h-3 mr-1" />
                            Export
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ) : (
                    <Card className="bg-slate-900 border-slate-800 h-64">
                      <CardContent className="flex items-center justify-center h-full">
                        <div className="text-center">
                          <Languages className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                          <p className="text-slate-400">Translation results will appear here</p>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="detect">
              <div className="max-w-4xl">
                <Card className="bg-slate-900 border-slate-800">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Globe className="w-6 h-6 mr-2 text-purple-400" />
                      Language Detection
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Enter text for language detection:
                      </label>
                      <Textarea
                        placeholder="Paste text in any language..."
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        className="min-h-32 bg-slate-800 border-slate-700 text-slate-50 resize-none"
                        disabled={detectLanguageMutation.isPending}
                      />
                    </div>

                    {detectLanguageMutation.isPending && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-400">Analyzing language...</span>
                          <span className="text-slate-400">AI detection</span>
                        </div>
                        <Progress value={80} className="h-2" />
                      </div>
                    )}

                    <div className="flex space-x-3">
                      <Button 
                        onClick={handleDetectLanguage}
                        disabled={detectLanguageMutation.isPending || !inputText.trim()}
                        className="bg-purple-500 hover:bg-purple-600 text-white"
                      >
                        {detectLanguageMutation.isPending ? "Detecting..." : "Detect Language"}
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={() => setInputText("")}
                        className="border-slate-700 text-slate-300 hover:bg-slate-800"
                      >
                        Clear
                      </Button>
                    </div>

                    {detectLanguageMutation.data && (
                      <div className="border-t border-slate-800 pt-4">
                        <h4 className="font-medium text-slate-50 mb-3">Detection Results</h4>
                        <div className="space-y-2">
                          {detectLanguageMutation.data.map((result, index) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-slate-800 rounded-lg">
                              <div className="flex items-center space-x-3">
                                <span className="text-sm font-medium text-slate-50">{result.language}</span>
                                <Badge className="bg-slate-700 text-slate-300">
                                  {result.script}
                                </Badge>
                                {result.region && (
                                  <Badge className="bg-slate-700 text-slate-300">
                                    {result.region}
                                  </Badge>
                                )}
                              </div>
                              <div className="flex items-center space-x-2">
                                <div className="w-16 bg-slate-700 rounded-full h-2">
                                  <div 
                                    className="h-2 rounded-full bg-purple-500"
                                    style={{ width: `${result.confidence * 100}%` }}
                                  />
                                </div>
                                <span className="text-sm text-slate-400 w-12">
                                  {(result.confidence * 100).toFixed(0)}%
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="history">
              <div className="space-y-4">
                {translationHistory.map((translation) => (
                  <Card key={translation.id} className="bg-slate-900 border-slate-800">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-4">
                          <Badge className="bg-blue-500/20 text-blue-400">
                            {getLanguageFlag(translation.sourceLang)} → {getLanguageFlag(translation.targetLang)}
                          </Badge>
                          <span className="text-sm text-slate-400">
                            {new Date(translation.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <Badge className="bg-emerald-500/20 text-emerald-400">
                          {(translation.confidence * 100).toFixed(1)}% confidence
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-slate-400 mb-2 uppercase">Original ({getLanguageName(translation.sourceLang)})</p>
                          <p className="text-slate-300 p-3 bg-slate-800 rounded-lg">{translation.originalText}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-400 mb-2 uppercase">Translation ({getLanguageName(translation.targetLang)})</p>
                          <p className="text-slate-50 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                            {translation.translatedText}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}