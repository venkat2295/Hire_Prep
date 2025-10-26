import dayjs from "dayjs";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Calendar,
  Trophy,
  Home,
  RotateCcw,
  BarChart3,
  Award,
  CheckCircle2,
  Lightbulb,
} from "lucide-react";

import {
  getFeedbackByInterviewId,
  getInterviewById,
} from "@/lib/actions/general.action";
import { getCurrentUser } from "@/lib/actions/auth.action";

const Feedback = async ({ params }: RouteParams) => {
  const { id } = await params;
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in");
  }

  // Get the interview details
  const interview = await getInterviewById({
    interviewId: id,
    userId: user?.id || "",
  });

  if (!interview) {
    redirect("/interview");
  }

  // Get feedback for this interview
  const feedback = await getFeedbackByInterviewId({
    interviewId: id,
    userId: user?.id || "",
  });

  if (!feedback) {
    redirect(`/interview/${id}`);
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-400";
    if (score >= 60) return "text-yellow-400";
    return "text-red-400";
  };

  const getGrade = (score: number) => {
    if (score >= 90) return "A+";
    if (score >= 80) return "A";
    if (score >= 70) return "B";
    if (score >= 60) return "C";
    return "D";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-indigo-900 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-[url('/pattern.png')] opacity-5" />
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent to-gray-900/50" />

      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <div className="animate-in fade-in slide-in-from-top-4 duration-600">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">
                Interview Feedback
              </h1>
              <p className="text-gray-300">
                {interview.role} - {interview.level} Level
              </p>
            </div>
            <div className="flex gap-3">
              <Link href={`/interview/${id}`}>
                <button className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg transition-colors">
                  <RotateCcw className="w-4 h-4" />
                  Retake
                </button>
              </Link>
              <Link href="/">
                <button className="flex items-center gap-2 px-4 py-2 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-400 rounded-lg transition-colors">
                  <Home className="w-4 h-4" />
                  Home
                </button>
              </Link>
            </div>
          </div>
        </div>

        {/* Score Overview */}
        <div className="glass-card p-8 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-600 delay-[400ms]">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-6">
            {/* Score Display */}
            <div className="text-center md:text-left">
              <div className="text-6xl font-bold mb-2 animate-in zoom-in-50 duration-600 delay-[600ms]">
                <span className={`${getScoreColor(feedback.totalScore || 0)}`}>
                  {feedback.totalScore}
                </span>
                <span className="text-gray-500 text-4xl">/100</span>
              </div>
              <p className="text-gray-300">Overall Score</p>
            </div>

            {/* Stats */}
            <div className="flex gap-6">
              <div className="text-center hover:scale-105 transition-transform duration-200">
                <div className="p-3 rounded-xl bg-blue-500/20 backdrop-blur-sm mb-2 mx-auto w-fit">
                  <Calendar className="w-6 h-6 text-blue-400" />
                </div>
                <p className="text-sm text-gray-300">
                  {feedback.createdAt
                    ? dayjs(feedback.createdAt).format("MMM D, YYYY")
                    : "N/A"}
                </p>
              </div>

              <div className="text-center hover:scale-105 transition-transform duration-200">
                <div className="p-3 rounded-xl bg-purple-500/20 backdrop-blur-sm mb-2 mx-auto w-fit">
                  <BarChart3 className="w-6 h-6 text-purple-400" />
                </div>
                <p className="text-sm text-gray-300">
                  {feedback.categoryScores?.length || 0} Categories
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Overall Assessment */}
        {feedback.finalAssessment && (
          <div className="glass-card p-6 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-600 delay-[500ms]">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-indigo-500/20 backdrop-blur-sm">
                <Award className="w-5 h-5 text-indigo-400" />
              </div>
              <h3 className="text-xl font-semibold text-white">
                Overall Assessment
              </h3>
            </div>
            <p className="text-gray-300 leading-relaxed">
              {feedback.finalAssessment}
            </p>
          </div>
        )}

        {/* Category Scores */}
        <div className="glass-card p-6 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-600 delay-[600ms]">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-cyan-500/20 backdrop-blur-sm">
              <BarChart3 className="w-5 h-5 text-cyan-400" />
            </div>
            <h3 className="text-xl font-semibold text-white">
              Performance Breakdown
            </h3>
          </div>

          <div className="space-y-4">
            {feedback.categoryScores?.map((category: any, index: number) => (
              <div
                key={index}
                className="animate-in fade-in slide-in-from-left-4 duration-400"
                style={{ animationDelay: `${700 + index * 100}ms` }}
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="text-white font-medium">
                    {category.category}
                  </span>
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-bold ${getScoreColor(category.score)}`}
                    >
                      {category.score}/100
                    </span>
                    <span className="text-xs px-2 py-1 rounded-full bg-gray-700 text-gray-300">
                      {getGrade(category.score)}
                    </span>
                  </div>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-1000 delay-[${
                      700 + index * 100
                    }ms] ${
                      category.score >= 80
                        ? "bg-green-400"
                        : category.score >= 60
                        ? "bg-yellow-400"
                        : "bg-red-400"
                    }`}
                    style={{ width: `${category.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Strengths and Areas for Improvement */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Strengths */}
          {feedback.strengths && feedback.strengths.length > 0 && (
            <div className="glass-card p-6 animate-in fade-in slide-in-from-left-4 duration-600 delay-[700ms]">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-green-500/20 backdrop-blur-sm">
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                </div>
                <h3 className="text-xl font-semibold text-white">Strengths</h3>
              </div>
              <ul className="space-y-3">
                {feedback.strengths.map((strength: string, index: number) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 text-gray-300 animate-in fade-in slide-in-from-left-2 duration-400"
                    style={{ animationDelay: `${800 + index * 100}ms` }}
                  >
                    <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                    <span>{strength}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Areas for Improvement */}
          {feedback.improvements && feedback.improvements.length > 0 && (
            <div className="glass-card p-6 animate-in fade-in slide-in-from-right-4 duration-600 delay-[700ms]">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-yellow-500/20 backdrop-blur-sm">
                  <Lightbulb className="w-5 h-5 text-yellow-400" />
                </div>
                <h3 className="text-xl font-semibold text-white">
                  Areas for Improvement
                </h3>
              </div>
              <ul className="space-y-3">
                {feedback.improvements.map(
                  (improvement: string, index: number) => (
                    <li
                      key={index}
                      className="flex items-start gap-3 text-gray-300 animate-in fade-in slide-in-from-right-2 duration-400"
                      style={{ animationDelay: `${800 + index * 100}ms` }}
                    >
                      <Lightbulb className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                      <span>{improvement}</span>
                    </li>
                  )
                )}
              </ul>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center animate-in fade-in slide-in-from-bottom-4 duration-600 delay-[800ms]">
          <Link href={`/interview/${id}`}>
            <button className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg transition-all hover:scale-105">
              <RotateCcw className="w-5 h-5" />
              Retake Interview
            </button>
          </Link>
          <Link href="/interview">
            <button className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg transition-all hover:scale-105">
              <Trophy className="w-5 h-5" />
              New Interview
            </button>
          </Link>
          <Link href="/">
            <button className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-400 rounded-lg transition-all hover:scale-105">
              <Home className="w-5 h-5" />
              Back to Home
            </button>
          </Link>
        </div>
      </div>

      {/* Floating elements for visual appeal */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-full blur-xl animate-float" />
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-full blur-xl animate-float-delayed" />
    </div>
  );
};

export default Feedback;
