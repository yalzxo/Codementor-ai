"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Terminal, LogOut, User, History } from "lucide-react";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const [user, setUser] = useState<{ id: number; email: string } | null>(null);
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in
    api.getMe().then((u) => setUser(u)).catch(() => {});
  }, []);

  const handleLogout = () => {
    api.logout();
    setUser(null);
    router.push("/login");
  };

  return (
    <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20 group-hover:border-indigo-500/40 transition-colors">
              <Terminal className="h-5 w-5 text-indigo-400 group-hover:scale-105 transition-transform" />
            </div>
            <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
              CodeMentor <span className="text-indigo-400 font-extrabold glow-text">AI</span>
            </span>
          </Link>
          <span className="hidden sm:inline-block px-2.5 py-0.5 text-xs font-medium bg-indigo-500/10 text-indigo-300 rounded-full border border-indigo-500/20">
            DSA Interview Coach
          </span>
        </div>

        <nav className="flex items-center gap-4">
          <Link
            id="nav-dashboard"
            href="/dashboard"
            className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
          >
            Dashboard
          </Link>
          
          {user ? (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs text-slate-300">
                <User className="h-3.5 w-3.5 text-indigo-400" />
                <span className="max-w-[120px] truncate">{user.email}</span>
              </div>
              <button
                id="btn-logout"
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-xs font-semibold text-red-400 hover:text-red-300 transition-all cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                id="nav-login"
                href="/login"
                className="text-sm font-medium text-slate-400 hover:text-white px-3 py-1.5 transition-colors"
              >
                Sign In
              </Link>
              <Link
                id="nav-register"
                href="/register"
                className="text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 px-4 py-1.5 rounded-lg border border-indigo-500/30 shadow-lg shadow-indigo-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                Sign Up
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
