import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Settings, User, Bell, Shield, Database, Cpu, Globe, Zap, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function SettingsPage() {
  const { toast } = useToast();
  const [settings, setSettings] = useState({
    // General
    organizationName: "NewsLens AI",
    timezone: "America/New_York",
    language: "en",
    theme: "dark",
    
    // Notifications  
    emailNotifications: true,
    pushNotifications: true,
    analysisComplete: true,
    systemAlerts: true,
    weeklyReports: false,
    
    // Analysis
    autoProcessing: true,
    batchSize: 10,
    confidenceThreshold: 0.7,
    retentionDays: 90,
    
    // API
    apiRateLimit: 1000,
    webhookUrl: "",
    apiTimeout: 30,
    
    // Security
    twoFactorAuth: false,
    sessionTimeout: 24,
    ipRestriction: false,
    auditLogging: true,
  });

  const handleSettingChange = (key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    // Simulate API call
    setTimeout(() => {
      toast({
        title: "Settings Saved",
        description: "Your preferences have been updated successfully.",
      });
    }, 500);
  };

  const handleReset = () => {
    setSettings({
      organizationName: "NewsLens AI",
      timezone: "America/New_York", 
      language: "en",
      theme: "dark",
      emailNotifications: true,
      pushNotifications: true,
      analysisComplete: true,
      systemAlerts: true,
      weeklyReports: false,
      autoProcessing: true,
      batchSize: 10,
      confidenceThreshold: 0.7,
      retentionDays: 90,
      apiRateLimit: 1000,
      webhookUrl: "",
      apiTimeout: 30,
      twoFactorAuth: false,
      sessionTimeout: 24,
      ipRestriction: false,
      auditLogging: true,
    });
    toast({
      title: "Settings Reset",
      description: "All settings have been reset to defaults.",
    });
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-50">
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-slate-900 border-b border-slate-800 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-50">Settings</h2>
              <p className="text-sm text-slate-400">Manage your application preferences and configurations</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                onClick={handleReset}
                variant="outline" 
                className="bg-slate-800 hover:bg-slate-700 border-slate-700"
              >
                Reset to Defaults
              </Button>
              <Button 
                onClick={handleSave}
                className="bg-blue-500 hover:bg-blue-600 text-white"
              >
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-4xl mx-auto">
            <Tabs defaultValue="general" className="space-y-6">
              <TabsList className="bg-slate-800 border-slate-700">
                <TabsTrigger value="general" className="data-[state=active]:bg-slate-700">
                  <Settings className="w-4 h-4 mr-2" />
                  General
                </TabsTrigger>
                <TabsTrigger value="notifications" className="data-[state=active]:bg-slate-700">
                  <Bell className="w-4 h-4 mr-2" />
                  Notifications
                </TabsTrigger>
                <TabsTrigger value="analysis" className="data-[state=active]:bg-slate-700">
                  <Cpu className="w-4 h-4 mr-2" />
                  Analysis
                </TabsTrigger>
                <TabsTrigger value="api" className="data-[state=active]:bg-slate-700">
                  <Zap className="w-4 h-4 mr-2" />
                  API & Integration
                </TabsTrigger>
                <TabsTrigger value="security" className="data-[state=active]:bg-slate-700">
                  <Shield className="w-4 h-4 mr-2" />
                  Security
                </TabsTrigger>
              </TabsList>

              <TabsContent value="general">
                <div className="space-y-6">
                  <Card className="bg-slate-900 border-slate-800">
                    <CardHeader>
                      <CardTitle>Organization Settings</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="org-name">Organization Name</Label>
                          <Input
                            id="org-name"
                            value={settings.organizationName}
                            onChange={(e) => handleSettingChange("organizationName", e.target.value)}
                            className="bg-slate-800 border-slate-700"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="timezone">Timezone</Label>
                          <Select 
                            value={settings.timezone} 
                            onValueChange={(value) => handleSettingChange("timezone", value)}
                          >
                            <SelectTrigger className="bg-slate-800 border-slate-700">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-800 border-slate-700">
                              <SelectItem value="America/New_York">Eastern Time</SelectItem>
                              <SelectItem value="America/Chicago">Central Time</SelectItem>
                              <SelectItem value="America/Denver">Mountain Time</SelectItem>
                              <SelectItem value="America/Los_Angeles">Pacific Time</SelectItem>
                              <SelectItem value="Europe/London">London</SelectItem>
                              <SelectItem value="Europe/Paris">Paris</SelectItem>
                              <SelectItem value="Asia/Tokyo">Tokyo</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="language">Language</Label>
                          <Select 
                            value={settings.language} 
                            onValueChange={(value) => handleSettingChange("language", value)}
                          >
                            <SelectTrigger className="bg-slate-800 border-slate-700">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-800 border-slate-700">
                              <SelectItem value="en">English</SelectItem>
                              <SelectItem value="es">Spanish</SelectItem>
                              <SelectItem value="fr">French</SelectItem>
                              <SelectItem value="de">German</SelectItem>
                              <SelectItem value="ja">Japanese</SelectItem>
                              <SelectItem value="zh">Chinese</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="theme">Theme</Label>
                          <Select 
                            value={settings.theme} 
                            onValueChange={(value) => handleSettingChange("theme", value)}
                          >
                            <SelectTrigger className="bg-slate-800 border-slate-700">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-800 border-slate-700">
                              <SelectItem value="dark">Dark</SelectItem>
                              <SelectItem value="light">Light</SelectItem>
                              <SelectItem value="system">System</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-slate-900 border-slate-800">
                    <CardHeader>
                      <CardTitle>Storage & Data</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-3 gap-4">
                        <div className="text-center p-4 bg-slate-800 rounded-lg">
                          <Database className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                          <div className="text-lg font-bold text-slate-50">2.4 GB</div>
                          <div className="text-sm text-slate-400">Used Storage</div>
                        </div>
                        <div className="text-center p-4 bg-slate-800 rounded-lg">
                          <Globe className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                          <div className="text-lg font-bold text-slate-50">15,847</div>
                          <div className="text-sm text-slate-400">Files Processed</div>
                        </div>
                        <div className="text-center p-4 bg-slate-800 rounded-lg">
                          <Cpu className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                          <div className="text-lg font-bold text-slate-50">94.2%</div>
                          <div className="text-sm text-slate-400">System Health</div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-300">Storage Usage</span>
                          <span className="text-slate-400">2.4 GB / 10 GB</span>
                        </div>
                        <Progress value={24} className="h-2" />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="notifications">
                <Card className="bg-slate-900 border-slate-800">
                  <CardHeader>
                    <CardTitle>Notification Preferences</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-slate-50">Email Notifications</div>
                          <div className="text-xs text-slate-400">Receive notifications via email</div>
                        </div>
                        <Switch 
                          checked={settings.emailNotifications}
                          onCheckedChange={(checked) => handleSettingChange("emailNotifications", checked)}
                        />
                      </div>
                      <Separator className="bg-slate-800" />
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-slate-50">Push Notifications</div>
                          <div className="text-xs text-slate-400">Browser push notifications</div>
                        </div>
                        <Switch 
                          checked={settings.pushNotifications}
                          onCheckedChange={(checked) => handleSettingChange("pushNotifications", checked)}
                        />
                      </div>
                      <Separator className="bg-slate-800" />
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-slate-50">Analysis Complete</div>
                          <div className="text-xs text-slate-400">Notify when analysis jobs finish</div>
                        </div>
                        <Switch 
                          checked={settings.analysisComplete}
                          onCheckedChange={(checked) => handleSettingChange("analysisComplete", checked)}
                        />
                      </div>
                      <Separator className="bg-slate-800" />
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-slate-50">System Alerts</div>
                          <div className="text-xs text-slate-400">Important system notifications</div>
                        </div>
                        <Switch 
                          checked={settings.systemAlerts}
                          onCheckedChange={(checked) => handleSettingChange("systemAlerts", checked)}
                        />
                      </div>
                      <Separator className="bg-slate-800" />
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-slate-50">Weekly Reports</div>
                          <div className="text-xs text-slate-400">Weekly summary reports</div>
                        </div>
                        <Switch 
                          checked={settings.weeklyReports}
                          onCheckedChange={(checked) => handleSettingChange("weeklyReports", checked)}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="analysis">
                <Card className="bg-slate-900 border-slate-800">
                  <CardHeader>
                    <CardTitle>Analysis Configuration</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-slate-50">Auto-Processing</div>
                          <div className="text-xs text-slate-400">Automatically start analysis on upload</div>
                        </div>
                        <Switch 
                          checked={settings.autoProcessing}
                          onCheckedChange={(checked) => handleSettingChange("autoProcessing", checked)}
                        />
                      </div>
                      <Separator className="bg-slate-800" />
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="batch-size">Batch Size</Label>
                          <Select 
                            value={settings.batchSize.toString()} 
                            onValueChange={(value) => handleSettingChange("batchSize", parseInt(value))}
                          >
                            <SelectTrigger className="bg-slate-800 border-slate-700">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-800 border-slate-700">
                              <SelectItem value="1">1 file at a time</SelectItem>
                              <SelectItem value="5">5 files at a time</SelectItem>
                              <SelectItem value="10">10 files at a time</SelectItem>
                              <SelectItem value="20">20 files at a time</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="confidence">Confidence Threshold</Label>
                          <Select 
                            value={settings.confidenceThreshold.toString()} 
                            onValueChange={(value) => handleSettingChange("confidenceThreshold", parseFloat(value))}
                          >
                            <SelectTrigger className="bg-slate-800 border-slate-700">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-800 border-slate-700">
                              <SelectItem value="0.5">50% (Low)</SelectItem>
                              <SelectItem value="0.7">70% (Medium)</SelectItem>
                              <SelectItem value="0.8">80% (High)</SelectItem>
                              <SelectItem value="0.9">90% (Very High)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="retention">Data Retention (Days)</Label>
                        <Select 
                          value={settings.retentionDays.toString()} 
                          onValueChange={(value) => handleSettingChange("retentionDays", parseInt(value))}
                        >
                          <SelectTrigger className="bg-slate-800 border-slate-700">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-slate-800 border-slate-700">
                            <SelectItem value="30">30 days</SelectItem>
                            <SelectItem value="60">60 days</SelectItem>
                            <SelectItem value="90">90 days</SelectItem>
                            <SelectItem value="180">180 days</SelectItem>
                            <SelectItem value="365">1 year</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="api">
                <Card className="bg-slate-900 border-slate-800">
                  <CardHeader>
                    <CardTitle>API & Integration Settings</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="rate-limit">API Rate Limit (per hour)</Label>
                        <Select 
                          value={settings.apiRateLimit.toString()} 
                          onValueChange={(value) => handleSettingChange("apiRateLimit", parseInt(value))}
                        >
                          <SelectTrigger className="bg-slate-800 border-slate-700">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-slate-800 border-slate-700">
                            <SelectItem value="100">100 requests</SelectItem>
                            <SelectItem value="500">500 requests</SelectItem>
                            <SelectItem value="1000">1,000 requests</SelectItem>
                            <SelectItem value="5000">5,000 requests</SelectItem>
                            <SelectItem value="10000">10,000 requests</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="timeout">API Timeout (seconds)</Label>
                        <Select 
                          value={settings.apiTimeout.toString()} 
                          onValueChange={(value) => handleSettingChange("apiTimeout", parseInt(value))}
                        >
                          <SelectTrigger className="bg-slate-800 border-slate-700">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-slate-800 border-slate-700">
                            <SelectItem value="10">10 seconds</SelectItem>
                            <SelectItem value="30">30 seconds</SelectItem>
                            <SelectItem value="60">60 seconds</SelectItem>
                            <SelectItem value="120">120 seconds</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="webhook">Webhook URL</Label>
                      <Input
                        id="webhook"
                        placeholder="https://your-api.com/webhook"
                        value={settings.webhookUrl}
                        onChange={(e) => handleSettingChange("webhookUrl", e.target.value)}
                        className="bg-slate-800 border-slate-700"
                      />
                      <p className="text-xs text-slate-400">Optional webhook for receiving analysis results</p>
                    </div>
                    <div className="p-4 bg-slate-800 rounded-lg">
                      <h4 className="text-sm font-medium text-slate-50 mb-2">API Status</h4>
                      <div className="flex items-center space-x-4">
                        <Badge className="bg-emerald-500/20 text-emerald-400">Active</Badge>
                        <span className="text-sm text-slate-400">Last request: 2 minutes ago</span>
                        <span className="text-sm text-slate-400">•</span>
                        <span className="text-sm text-slate-400">847 requests today</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="security">
                <Card className="bg-slate-900 border-slate-800">
                  <CardHeader>
                    <CardTitle>Security Settings</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-slate-50">Two-Factor Authentication</div>
                          <div className="text-xs text-slate-400">Add extra security to your account</div>
                        </div>
                        <Switch 
                          checked={settings.twoFactorAuth}
                          onCheckedChange={(checked) => handleSettingChange("twoFactorAuth", checked)}
                        />
                      </div>
                      <Separator className="bg-slate-800" />
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="session-timeout">Session Timeout (hours)</Label>
                          <Select 
                            value={settings.sessionTimeout.toString()} 
                            onValueChange={(value) => handleSettingChange("sessionTimeout", parseInt(value))}
                          >
                            <SelectTrigger className="bg-slate-800 border-slate-700">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-800 border-slate-700">
                              <SelectItem value="1">1 hour</SelectItem>
                              <SelectItem value="8">8 hours</SelectItem>
                              <SelectItem value="24">24 hours</SelectItem>
                              <SelectItem value="168">1 week</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex items-end">
                          <div className="w-full">
                            <div className="flex items-center justify-between mb-2">
                              <div>
                                <div className="text-sm font-medium text-slate-50">IP Restriction</div>
                                <div className="text-xs text-slate-400">Restrict access by IP address</div>
                              </div>
                              <Switch 
                                checked={settings.ipRestriction}
                                onCheckedChange={(checked) => handleSettingChange("ipRestriction", checked)}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                      <Separator className="bg-slate-800" />
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-slate-50">Audit Logging</div>
                          <div className="text-xs text-slate-400">Log all user activities</div>
                        </div>
                        <Switch 
                          checked={settings.auditLogging}
                          onCheckedChange={(checked) => handleSettingChange("auditLogging", checked)}
                        />
                      </div>
                    </div>
                    
                    <div className="p-4 bg-slate-800 rounded-lg">
                      <h4 className="text-sm font-medium text-slate-50 mb-3">Security Status</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-xs text-slate-400">Last Login</div>
                          <div className="text-sm text-slate-50">2 hours ago</div>
                        </div>
                        <div>
                          <div className="text-xs text-slate-400">Failed Attempts</div>
                          <div className="text-sm text-slate-50">0 in last 24h</div>
                        </div>
                        <div>
                          <div className="text-xs text-slate-400">Active Sessions</div>
                          <div className="text-sm text-slate-50">2 sessions</div>
                        </div>
                        <div>
                          <div className="text-xs text-slate-400">Security Score</div>
                          <div className="text-sm text-emerald-400">Excellent</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}