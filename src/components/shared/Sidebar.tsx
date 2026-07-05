"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Database, LogOut, Menu } from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";

interface SidebarProps {
  role: "admin" | "user";
}

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Auto-collapse based on window size
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsCollapsed(true);
      } else {
        setIsCollapsed(false);
      }
    };
    
    // Initial check
    handleResize();

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const adminLinks = [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  ];

  const userLinks = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  ];

  const links = role === "admin" ? adminLinks : userLinks;

  const handleLogout = async () => {
    await signOut({
        fetchOptions: {
            onSuccess: () => {
                router.push("/login");
            },
        },
    });
  };

  return (
    <div className={`${isCollapsed ? "w-20" : "w-64"} bg-zinc-900 border-r border-zinc-800 flex flex-col min-h-screen relative overflow-hidden transition-all duration-300 flex-shrink-0`}>
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-blue-500/10 to-transparent pointer-events-none" />
      
      <div className={`p-4 relative z-10 flex items-center ${isCollapsed ? "justify-center" : "justify-between"}`}>
        <div className="flex items-center space-x-3 overflow-hidden">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0">
              <Database className="w-4 h-4 text-white" />
          </div>
          {!isCollapsed && (
            <h1 className="text-xl font-bold text-white tracking-tight whitespace-nowrap">CSV<span className="text-blue-400">RAG</span></h1>
          )}
        </div>
        
        {/* Toggle button */}
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={`text-zinc-400 hover:text-white hover:bg-zinc-800 ${isCollapsed ? "hidden" : "flex"}`}
        >
          <Menu className="w-5 h-5" />
        </Button>
      </div>

      {isCollapsed && (
        <div className="flex justify-center mb-4 relative z-10">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="text-zinc-400 hover:text-white hover:bg-zinc-800"
          >
            <Menu className="w-5 h-5" />
          </Button>
        </div>
      )}

      <div className="flex-1 px-4 py-4 space-y-2 relative z-10">
        {!isCollapsed && (
          <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4 px-2">Menu</div>
        )}
        {links.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.name}
              href={link.href}
              title={isCollapsed ? link.name : undefined}
              className={`flex items-center ${isCollapsed ? "justify-center" : "space-x-3 px-3"} py-2.5 rounded-lg transition-all duration-200 group ${
                isActive 
                  ? "bg-blue-600/10 text-blue-400 font-medium" 
                  : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
              }`}
            >
              <link.icon className={`w-5 h-5 flex-shrink-0 ${isActive ? "text-blue-400" : "text-zinc-500 group-hover:text-zinc-300"}`} />
              {!isCollapsed && <span className="whitespace-nowrap">{link.name}</span>}
              {isActive && (
                <div className={`absolute left-0 w-1 h-8 bg-blue-500 rounded-r-full`} />
              )}
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-zinc-800 relative z-10">
        <button
          onClick={handleLogout}
          title={isCollapsed ? "Logout" : undefined}
          className={`w-full flex items-center ${isCollapsed ? "justify-center" : "space-x-3 px-3"} py-2.5 rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-red-400 transition-all duration-200 group`}
        >
          <LogOut className="w-5 h-5 flex-shrink-0 text-zinc-500 group-hover:text-red-400 transition-colors" />
          {!isCollapsed && <span className="whitespace-nowrap">Logout</span>}
        </button>
      </div>
    </div>
  );
}
