"use client";

import { useState, useEffect } from "react";
import { Sparkles, Zap, Target } from "lucide-react";

import Agent from "@/components/Agent";
import { getCurrentUser } from "@/lib/actions/auth.action";

interface User {
  name: string;
  email: string;
  id: string;
}

const Page = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await getCurrentUser();
        setUser(userData);
      } catch (error) {
        console.error("Error fetching user:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-transparent border-t-white/40" />
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/10 via-purple-900/5 to-pink-900/10" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.1)_0%,_transparent_50%)]" />

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-12">
        {/* Header Section */}
        <div className="text-center mb-12 animate-in fade-in slide-in-from-top-4 duration-600">
          <div className="inline-flex items-center gap-3 mb-6 hover:scale-105 transition-transform duration-200">
            <div className="relative">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl blur opacity-30 animate-pulse" />
            </div>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold mb-6 animate-in fade-in slide-in-from-bottom-4 duration-600 delay-200">
            <span className="bg-gradient-to-r from-white via-gray-100 to-gray-300 bg-clip-text text-transparent">
              Generate Your
            </span>
            <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              AI Interview
            </span>
          </h1>

          <p className="text-gray-300 text-lg md:text-xl max-w-2xl mx-auto mb-8 animate-in fade-in slide-in-from-bottom-4 duration-600 delay-300">
            Create personalized interview experiences powered by advanced AI
            technology. Practice with real-time feedback and improve your
            skills.
          </p>

          {/* Feature highlights */}
          <div className="flex flex-wrap justify-center gap-6 mb-12 animate-in fade-in slide-in-from-bottom-4 duration-600 delay-400">
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <div className="p-2 rounded-lg bg-green-500/20 backdrop-blur-sm">
                <Zap className="w-4 h-4 text-green-400" />
              </div>
              <span>Real-time AI feedback</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <div className="p-2 rounded-lg bg-blue-500/20 backdrop-blur-sm">
                <Target className="w-4 h-4 text-blue-400" />
              </div>
              <span>Personalized questions</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <div className="p-2 rounded-lg bg-purple-500/20 backdrop-blur-sm">
                <Sparkles className="w-4 h-4 text-purple-400" />
              </div>
              <span>Industry-specific scenarios</span>
            </div>
          </div>
        </div>

        {/* Agent Component */}
        <div className="animate-in fade-in slide-in-from-bottom-8 duration-600 delay-500">
          <Agent
            userName={user?.name || "User"}
            userId={user?.id}
            type="generate"
          />
        </div>
      </div>

      {/* Floating elements for visual appeal */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-full blur-xl animate-float" />
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-full blur-xl animate-float-delayed" />
    </div>
  );
};

export default Page;
