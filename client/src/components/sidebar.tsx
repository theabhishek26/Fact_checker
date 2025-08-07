import { Link, useLocation } from "wouter";
import { 
  BarChart3, 
  Newspaper, 
  Shield, 
  Globe, 
  Upload, 
  Settings, 
  History, 
  Bot,
  Users,
  Eye,
  Clock
} from "lucide-react";

const navigationItems = [
  {
    section: "Analysis",
    items: [
      { href: "/", icon: BarChart3, label: "Dashboard" },
      { href: "/content-analysis", icon: Newspaper, label: "Content Analysis" },
      { href: "/fact-check", icon: Shield, label: "Fact Checking" },
      { href: "/multi-language", icon: Globe, label: "Multi-Language" },
    ]
  },
  {
    section: "Processing",
    items: [
      { href: "/upload", icon: Upload, label: "Content Upload" },
      { href: "/queue", icon: Clock, label: "Processing Queue" },
      { href: "/history", icon: History, label: "History" },
    ]
  },
  {
    section: "Settings",
    items: [
      { href: "/ai-models", icon: Bot, label: "AI Models" },
      { href: "/team", icon: Users, label: "Team" },
      { href: "/settings", icon: Settings, label: "Settings" },
    ]
  }
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
            <Eye className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-50">NewsLens Pro</h1>
            <p className="text-xs text-slate-400">AI Newsroom Intelligence</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navigationItems.map((section) => (
          <div key={section.section} className="mb-6">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
              {section.section}
            </h3>
            <div className="space-y-1">
              {section.items.map((item) => {
                const isActive = location === item.href;
                const Icon = item.icon;
                
                return (
                  <Link 
                    key={item.href} 
                    href={item.href}
                    className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      isActive 
                        ? "text-blue-400 bg-blue-400/10" 
                        : "text-slate-300 hover:text-slate-50 hover:bg-slate-800"
                    }`}
                  >
                    <Icon className="w-5 h-5 mr-3" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center">
            <span className="text-sm font-medium text-white">JD</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-50">Jane Doe</p>
            <p className="text-xs text-slate-400">Senior Journalist</p>
          </div>
        </div>
      </div>
    </div>
  );
}
