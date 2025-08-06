import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Users, Plus, Search, Crown, Shield, User, Mail, Calendar, MoreHorizontal } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "admin" | "editor" | "viewer";
  status: "active" | "pending" | "inactive";
  lastActive: string;
  joinedDate: string;
  avatar?: string;
}

export default function TeamPage() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("viewer");

  // Mock team data
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([
    {
      id: "1",
      name: "Sarah Johnson",
      email: "sarah.johnson@example.com",
      role: "admin",
      status: "active",
      lastActive: "2 hours ago",
      joinedDate: "2023-10-15",
      avatar: "SJ"
    },
    {
      id: "2",
      name: "Michael Chen",
      email: "michael.chen@example.com",
      role: "editor",
      status: "active",
      lastActive: "5 minutes ago",
      joinedDate: "2023-11-02",
      avatar: "MC"
    },
    {
      id: "3",
      name: "Emily Rodriguez",
      email: "emily.rodriguez@example.com",
      role: "editor",
      status: "active",
      lastActive: "1 day ago",
      joinedDate: "2023-11-18",
      avatar: "ER"
    },
    {
      id: "4",
      name: "David Kim",
      email: "david.kim@example.com",
      role: "viewer",
      status: "pending",
      lastActive: "Never",
      joinedDate: "2024-01-03",
      avatar: "DK"
    },
    {
      id: "5",
      name: "Lisa Thompson",
      email: "lisa.thompson@example.com",
      role: "viewer",
      status: "inactive",
      lastActive: "2 weeks ago",
      joinedDate: "2023-09-12",
      avatar: "LT"
    }
  ]);

  const filteredMembers = teamMembers.filter(member => {
    const matchesSearch = member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         member.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === "all" || member.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const stats = {
    total: teamMembers.length,
    active: teamMembers.filter(m => m.status === "active").length,
    pending: teamMembers.filter(m => m.status === "pending").length,
    admins: teamMembers.filter(m => m.role === "admin").length,
    editors: teamMembers.filter(m => m.role === "editor").length,
    viewers: teamMembers.filter(m => m.role === "viewer").length,
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "admin": return <Crown className="w-4 h-4 text-amber-400" />;
      case "editor": return <Shield className="w-4 h-4 text-blue-400" />;
      case "viewer": return <User className="w-4 h-4 text-slate-400" />;
      default: return <User className="w-4 h-4 text-slate-400" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin": return "bg-amber-500/20 text-amber-400";
      case "editor": return "bg-blue-500/20 text-blue-400";
      case "viewer": return "bg-slate-500/20 text-slate-400";
      default: return "bg-slate-500/20 text-slate-400";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-emerald-500/20 text-emerald-400";
      case "pending": return "bg-amber-500/20 text-amber-400";
      case "inactive": return "bg-red-500/20 text-red-400";
      default: return "bg-slate-500/20 text-slate-400";
    }
  };

  const handleInviteMember = () => {
    if (!inviteEmail.trim()) {
      toast({
        title: "Enter Email",
        description: "Please enter an email address to send the invitation.",
        variant: "destructive",
      });
      return;
    }

    // Simulate API call
    setTimeout(() => {
      const newMember: TeamMember = {
        id: Date.now().toString(),
        name: inviteEmail.split('@')[0],
        email: inviteEmail,
        role: inviteRole as "admin" | "editor" | "viewer",
        status: "pending",
        lastActive: "Never",
        joinedDate: new Date().toISOString().split('T')[0],
      };

      setTeamMembers(prev => [...prev, newMember]);
      setIsInviteOpen(false);
      setInviteEmail("");
      setInviteRole("viewer");

      toast({
        title: "Invitation Sent",
        description: `An invitation has been sent to ${inviteEmail}`,
      });
    }, 1000);
  };

  const handleRoleChange = (memberId: string, newRole: string) => {
    setTeamMembers(prev => 
      prev.map(member => 
        member.id === memberId 
          ? { ...member, role: newRole as "admin" | "editor" | "viewer" }
          : member
      )
    );

    toast({
      title: "Role Updated",
      description: "Team member role has been successfully updated.",
    });
  };

  const handleRemoveMember = (memberId: string) => {
    const member = teamMembers.find(m => m.id === memberId);
    setTeamMembers(prev => prev.filter(m => m.id !== memberId));
    
    toast({
      title: "Member Removed",
      description: `${member?.name} has been removed from the team.`,
    });
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-50">
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-slate-900 border-b border-slate-800 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-50">Team Management</h2>
              <p className="text-sm text-slate-400">Manage team members and their access permissions</p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge className="bg-emerald-500/20 text-emerald-400">
                {stats.active} Active
              </Badge>
              <Badge className="bg-amber-500/20 text-amber-400">
                {stats.pending} Pending
              </Badge>
              <Dialog open={isInviteOpen} onOpenChange={setIsInviteOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-500 hover:bg-blue-600 text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    Invite Member
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-slate-900 border-slate-800">
                  <DialogHeader>
                    <DialogTitle>Invite Team Member</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="invite-email">Email Address</Label>
                      <Input
                        id="invite-email"
                        type="email"
                        placeholder="colleague@example.com"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        className="bg-slate-800 border-slate-700"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="invite-role">Role</Label>
                      <Select value={inviteRole} onValueChange={setInviteRole}>
                        <SelectTrigger className="bg-slate-800 border-slate-700">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-800 border-slate-700">
                          <SelectItem value="admin">Admin - Full access</SelectItem>
                          <SelectItem value="editor">Editor - Can analyze content</SelectItem>
                          <SelectItem value="viewer">Viewer - Read-only access</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex space-x-3 pt-4">
                      <Button onClick={handleInviteMember} className="bg-blue-500 hover:bg-blue-600">
                        Send Invitation
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={() => setIsInviteOpen(false)}
                        className="border-slate-700"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-6">
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-4 text-center">
                <Users className="w-6 h-6 text-blue-400 mx-auto mb-2" />
                <div className="text-xl font-bold text-slate-50">{stats.total}</div>
                <div className="text-xs text-slate-400">Total Members</div>
              </CardContent>
            </Card>
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-4 text-center">
                <div className="text-xl font-bold text-emerald-400">{stats.active}</div>
                <div className="text-xs text-slate-400">Active</div>
              </CardContent>
            </Card>
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-4 text-center">
                <div className="text-xl font-bold text-amber-400">{stats.pending}</div>
                <div className="text-xs text-slate-400">Pending</div>
              </CardContent>
            </Card>
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-4 text-center">
                <Crown className="w-5 h-5 text-amber-400 mx-auto mb-2" />
                <div className="text-xl font-bold text-amber-400">{stats.admins}</div>
                <div className="text-xs text-slate-400">Admins</div>
              </CardContent>
            </Card>
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-4 text-center">
                <Shield className="w-5 h-5 text-blue-400 mx-auto mb-2" />
                <div className="text-xl font-bold text-blue-400">{stats.editors}</div>
                <div className="text-xs text-slate-400">Editors</div>
              </CardContent>
            </Card>
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="p-4 text-center">
                <User className="w-5 h-5 text-slate-400 mx-auto mb-2" />
                <div className="text-xl font-bold text-slate-400">{stats.viewers}</div>
                <div className="text-xs text-slate-400">Viewers</div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <Input
                  placeholder="Search team members..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-slate-800 border-slate-700 text-slate-50 w-64"
                />
              </div>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="bg-slate-800 border-slate-700 w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="editor">Editor</SelectItem>
                  <SelectItem value="viewer">Viewer</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Team Members List */}
          <div className="space-y-4">
            {filteredMembers.length === 0 ? (
              <Card className="bg-slate-900 border-slate-800">
                <CardContent className="flex items-center justify-center h-32">
                  <p className="text-slate-400">No team members found</p>
                </CardContent>
              </Card>
            ) : (
              filteredMembers.map((member) => (
                <Card key={member.id} className="bg-slate-900 border-slate-800">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={member.avatar} />
                          <AvatarFallback className="bg-slate-800 text-slate-50">
                            {member.avatar || member.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-1">
                            <h3 className="text-lg font-medium text-slate-50">{member.name}</h3>
                            <Badge className={getRoleColor(member.role)}>
                              {getRoleIcon(member.role)}
                              <span className="ml-1 capitalize">{member.role}</span>
                            </Badge>
                            <Badge className={getStatusColor(member.status)}>
                              <span className="capitalize">{member.status}</span>
                            </Badge>
                          </div>
                          
                          <div className="flex items-center space-x-4 text-sm text-slate-400">
                            <div className="flex items-center space-x-1">
                              <Mail className="w-3 h-3" />
                              <span>{member.email}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Calendar className="w-3 h-3" />
                              <span>Joined {new Date(member.joinedDate).toLocaleDateString()}</span>
                            </div>
                            <span>Last active: {member.lastActive}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        {member.role !== "admin" && (
                          <Select 
                            value={member.role} 
                            onValueChange={(value) => handleRoleChange(member.id, value)}
                          >
                            <SelectTrigger className="bg-slate-800 border-slate-700 w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-800 border-slate-700">
                              <SelectItem value="admin">Admin</SelectItem>
                              <SelectItem value="editor">Editor</SelectItem>
                              <SelectItem value="viewer">Viewer</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                        
                        {member.role !== "admin" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveMember(member.id)}
                            className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                          >
                            Remove
                          </Button>
                        )}
                        
                        <Button variant="ghost" size="sm" className="text-slate-400">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Permissions Overview */}
          <Card className="bg-slate-900 border-slate-800 mt-8">
            <CardHeader>
              <CardTitle>Role Permissions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <div className="flex items-center space-x-2 mb-3">
                    <Crown className="w-5 h-5 text-amber-400" />
                    <h4 className="font-medium text-slate-50">Admin</h4>
                  </div>
                  <ul className="space-y-1 text-sm text-slate-400">
                    <li>• Full system access</li>
                    <li>• Manage team members</li>
                    <li>• Configure settings</li>
                    <li>• Access all analytics</li>
                    <li>• Export data</li>
                  </ul>
                </div>
                <div>
                  <div className="flex items-center space-x-2 mb-3">
                    <Shield className="w-5 h-5 text-blue-400" />
                    <h4 className="font-medium text-slate-50">Editor</h4>
                  </div>
                  <ul className="space-y-1 text-sm text-slate-400">
                    <li>• Upload and analyze content</li>
                    <li>• View all analysis results</li>
                    <li>• Access fact-checking</li>
                    <li>• Use multi-language tools</li>
                    <li>• Basic export features</li>
                  </ul>
                </div>
                <div>
                  <div className="flex items-center space-x-2 mb-3">
                    <User className="w-5 h-5 text-slate-400" />
                    <h4 className="font-medium text-slate-50">Viewer</h4>
                  </div>
                  <ul className="space-y-1 text-sm text-slate-400">
                    <li>• View analysis results</li>
                    <li>• Access dashboard</li>
                    <li>• Read-only permissions</li>
                    <li>• Basic filtering</li>
                    <li>• No editing rights</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}