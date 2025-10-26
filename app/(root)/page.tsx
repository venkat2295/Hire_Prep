"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import {
  Plus,
  Star,
  Zap,
  TrendingUp,
  Clock,
  Users,
  Sparkles,
} from "lucide-react";

type Interview = {
  id: string;
  role: string;
  level: string;
  questions: string[];
  techstack: string[];
  createdAt: string;
  userId: string;
  type: string;
  finalized: boolean;
};

import { Button } from "@/components/ui/button";
import InterviewCard from "@/components/InterviewCard";
import { getCurrentUser } from "@/lib/actions/auth.action";
import {
  getInterviewsByUserId,
  getLatestInterviews,
} from "@/lib/actions/general.action";

function Home() {
  const [user, setUser] = useState<{ id: string } | null>(null);
  const [userInterviews, setUserInterviews] = useState<Interview[]>([]);
  const [allInterview, setAllInterview] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);

        if (currentUser?.id) {
          const [userInterviewsRaw, allInterviewRaw] = await Promise.all([
            getInterviewsByUserId(currentUser.id),
            getLatestInterviews({ userId: currentUser.id }),
          ]);
          setUserInterviews(userInterviewsRaw ?? []);
          setAllInterview(allInterviewRaw ?? []);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const hasPastInterviews = userInterviews.length > 0;
  const hasUpcomingInterviews = allInterview.length > 0;

  if (loading) {
    return (
      <div className="relative min-h-screen bg-mesh flex items-center justify-center">
        <div className="glass p-8 rounded-2xl">
          <div className="flex items-center gap-3">
            <Sparkles className="w-6 h-6 text-purple-400 animate-pulse" />
            <div className="text-xl font-semibold text-gradient-purple">
              Loading your interviews...
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      {/* Hero Section */}
      <section className="glass-card p-8 mb-12 hover-lift animate-scale-up">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex flex-col gap-6 max-w-2xl animate-slide-in-left">
            <h1 className="text-4xl md:text-5xl font-bold text-gradient-purple">
              Get Interview-Ready with AI-Powered Practice
            </h1>
            <p className="text-xl text-gray-300 leading-relaxed">
              Practice real interview questions, get instant AI feedback, and
              boost your confidence for any tech role.
            </p>

            <div className="flex flex-wrap gap-4 mb-6">
              <div className="glass-dark p-3 rounded-xl flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-400" />
                <span className="text-sm text-white">AI-Powered Feedback</span>
              </div>
              <div className="glass-dark p-3 rounded-xl flex items-center gap-2">
                <Zap className="w-5 h-5 text-blue-400" />
                <span className="text-sm text-white">Real-time Analysis</span>
              </div>
              <div className="glass-dark p-3 rounded-xl flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-400" />
                <span className="text-sm text-white">Track Progress</span>
              </div>
            </div>

            <div className="w-fit hover-lift">
              <Button
                asChild
                className="gradient-primary text-white px-8 py-3 rounded-xl hover-glow text-lg font-semibold"
              >
                <Link
                  href="/interview"
                  className="flex items-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Start Your First Interview
                </Link>
              </Button>
            </div>
          </div>

          <div className="relative animate-scale-up">
            <div className="absolute inset-0 gradient-purple rounded-full blur-2xl opacity-30 animate-pulse-glow"></div>
            <Image
              src="/robot.png"
              alt="AI Interview Assistant"
              width={350}
              height={350}
              className="relative z-10 animate-float drop-shadow-2xl"
              priority
            />
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12 animate-slide-up">
        <div className="glass-card p-6 text-center hover-glow">
          <Users className="w-8 h-8 text-blue-400 mx-auto mb-2" />
          <div className="text-2xl font-bold text-white">
            {userInterviews.length}
          </div>
          <div className="text-sm text-gray-400">Interviews Taken</div>
        </div>
        <div className="glass-card p-6 text-center hover-glow">
          <Clock className="w-8 h-8 text-green-400 mx-auto mb-2" />
          <div className="text-2xl font-bold text-white">24/7</div>
          <div className="text-sm text-gray-400">Available</div>
        </div>
        <div className="glass-card p-6 text-center hover-glow">
          <Zap className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
          <div className="text-2xl font-bold text-white">Instant</div>
          <div className="text-sm text-gray-400">Feedback</div>
        </div>
        <div className="glass-card p-6 text-center hover-glow">
          <Star className="w-8 h-8 text-purple-400 mx-auto mb-2" />
          <div className="text-2xl font-bold text-white">AI</div>
          <div className="text-sm text-gray-400">Powered</div>
        </div>
      </section>

      {/* Your Interviews Section */}
      <section className="animate-slide-up">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold text-gradient-blue">
            Your Interview History
          </h2>
          <div className="hover-lift">
            <Button
              asChild
              className="glass-dark hover-glow"
            >
              <Link
                href="/interview"
                className="flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                New Interview
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            {hasPastInterviews ? (
              userInterviews?.map((interview) => (
                <div
                  key={interview.id}
                  className="animate-slide-up"
                >
                  <InterviewCard
                    userId={user?.id}
                    interviewId={interview.id}
                    role={interview.role}
                    type={interview.type}
                    techstack={interview.techstack}
                    createdAt={interview.createdAt}
                  />
                </div>
              ))
            ) : (
              <div className="col-span-full animate-fade-in">
                <div className="glass-card p-12 text-center">
                  <Sparkles className="w-16 h-16 text-purple-400 mx-auto mb-4 animate-float" />
                  <h3 className="text-xl font-semibold text-white mb-2">
                    No interviews yet
                  </h3>
                  <p className="text-gray-400 mb-6">
                    Start your first AI-powered interview practice session
                  </p>
                  <Button
                    asChild
                    className="gradient-primary text-white hover-glow"
                  >
                    <Link href="/interview">Start Your First Interview</Link>
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Community Interviews Section */}
      {hasUpcomingInterviews && (
        <section className="mt-16 animate-slide-up">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-gradient-pink">
              Practice with Others
            </h2>
            <div className="text-sm text-gray-400">
              Recent community interviews
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              {allInterview?.map((interview) => (
                <div
                  key={interview.id}
                  className="animate-slide-up"
                >
                  <InterviewCard
                    userId={user?.id}
                    interviewId={interview.id}
                    role={interview.role}
                    type={interview.type}
                    techstack={interview.techstack}
                    createdAt={interview.createdAt}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default Home;
