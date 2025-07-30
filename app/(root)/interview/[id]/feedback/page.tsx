import dayjs from "dayjs";
import Link from "next/link";
import { redirect } from "next/navigation";
import { motion } from "framer-motion";
import { 
  Calendar, 
  Trophy, 
  TrendingUp, 
  CheckCircle2, 
  Home,
  RotateCcw,
  Award,
  Lightbulb,
  BarChart3
} from "lucide-react";

import {
  getFeedbackByInterviewId,
  getInterviewById,
} from "@/lib/actions/general.action";
import { getCurrentUser } from "@/lib/actions/auth.action";

const Feedback = async ({ params }: RouteParams) => {
  const { id } = await params;
  const user = await getCurrentUser();

  const interview = await getInterviewById(id);
  if (!interview) redirect("/");

  const feedback = await getFeedbackByInterviewId({
    interviewId: id,
    userId: user?.id || "",
  });

  if (!feedback) redirect(`/interview/${id}`);

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-400";
    if (score >= 60) return "text-yellow-400";
    return "text-red-400";
  };

  const getScoreGradient = (score: number) => {
    if (score >= 80) return "from-green-500 to-emerald-500";
    if (score >= 60) return "from-yellow-500 to-orange-500";
    return "from-red-500 to-pink-500";
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/10 via-purple-900/5 to-pink-900/10" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(99,102,241,0.1)_0%,_transparent_50%)]" />
      
      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div 
            className="inline-flex items-center gap-3 mb-6"
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.2 }}
          >
            <div className="relative">
              <div className={`w-16 h-16 bg-gradient-to-br ${getScoreGradient(feedback.totalScore || 0)} rounded-2xl flex items-center justify-center shadow-lg`}>
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <div className={`absolute -inset-1 bg-gradient-to-r ${getScoreGradient(feedback.totalScore || 0)} rounded-2xl blur opacity-30 animate-pulse`} />
            </div>
          </motion.div>

          <motion.h1 
            className="text-3xl md:text-4xl font-bold mb-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <span className="bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              Interview Feedback
            </span>
          </motion.h1>

          <motion.p 
            className="text-gray-300 text-lg capitalize"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            {interview.role} Interview Results
          </motion.p>
        </motion.div>

        {/* Score Overview */}
        <motion.div 
          className="glass-card p-8 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-6">
            {/* Score Display */}
            <div className="text-center md:text-left">
              <motion.div 
                className="text-6xl font-bold mb-2"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.6, type: "spring", bounce: 0.5 }}
              >
                <span className={`${getScoreColor(feedback.totalScore || 0)}`}>
                  {feedback.totalScore}
                </span>
                <span className="text-gray-500 text-4xl">/100</span>
              </motion.div>
              <p className="text-gray-300">Overall Score</p>
            </div>

            {/* Stats */}
            <div className="flex gap-6">
              <motion.div 
                className="text-center"
                whileHover={{ scale: 1.05 }}
              >
                <div className="p-3 rounded-xl bg-blue-500/20 backdrop-blur-sm mb-2 mx-auto w-fit">
                  <Calendar className="w-6 h-6 text-blue-400" />
                </div>
                <p className="text-sm text-gray-300">
                  {feedback.createdAt
                    ? dayjs(feedback.createdAt).format("MMM D, YYYY")
                    : "N/A"}
                </p>
              </motion.div>

              <motion.div 
                className="text-center"
                whileHover={{ scale: 1.05 }}
              >
                <div className="p-3 rounded-xl bg-purple-500/20 backdrop-blur-sm mb-2 mx-auto w-fit">
                  <BarChart3 className="w-6 h-6 text-purple-400" />
                </div>
                <p className="text-sm text-gray-300">
                  {feedback.categoryScores?.length || 0} Categories
                </p>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Overall Assessment */}
        {feedback.finalAssessment && (
          <motion.div 
            className="glass-card p-6 mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-indigo-500/20 backdrop-blur-sm">
                <Award className="w-5 h-5 text-indigo-400" />
              </div>
              <h2 className="text-xl font-semibold text-white">Overall Assessment</h2>
            </div>
            <p className="text-gray-300 leading-relaxed">{feedback.finalAssessment}</p>
          </motion.div>
        )}

        {/* Category Breakdown */}
        {feedback.categoryScores && feedback.categoryScores.length > 0 && (
          <motion.div 
            className="glass-card p-6 mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-cyan-500/20 backdrop-blur-sm">
                <BarChart3 className="w-5 h-5 text-cyan-400" />
              </div>
              <h2 className="text-xl font-semibold text-white">Performance Breakdown</h2>
            </div>
            
            <div className="space-y-6">
              {feedback.categoryScores.map((category, index) => (
                <motion.div 
                  key={index}
                  className="bg-white/5 rounded-xl p-4 backdrop-blur-sm border border-white/10"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-white">{category.name}</h3>
                    <span className={`font-bold ${getScoreColor(category.score)}`}>
                      {category.score}/100
                    </span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-2 mb-3">
                    <motion.div 
                      className={`h-full bg-gradient-to-r ${getScoreGradient(category.score)} rounded-full`}
                      initial={{ width: 0 }}
                      animate={{ width: `${category.score}%` }}
                      transition={{ delay: 0.8 + index * 0.1, duration: 1 }}
                    />
                  </div>
                  <p className="text-gray-300 text-sm">{category.comment}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Strengths and Improvements */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Strengths */}
          {feedback.strengths && feedback.strengths.length > 0 && (
            <motion.div 
              className="glass-card p-6"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7, duration: 0.6 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-green-500/20 backdrop-blur-sm">
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                </div>
                <h3 className="text-lg font-semibold text-white">Strengths</h3>
              </div>
              <ul className="space-y-3">
                {feedback.strengths.map((strength, index) => (
                  <motion.li 
                    key={index}
                    className="flex items-start gap-3 text-gray-300"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 + index * 0.1 }}
                  >
                    <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                    {strength}
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          )}

          {/* Areas for Improvement */}
          {feedback.areasForImprovement && feedback.areasForImprovement.length > 0 && (
            <motion.div 
              className="glass-card p-6"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7, duration: 0.6 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-yellow-500/20 backdrop-blur-sm">
                  <Lightbulb className="w-5 h-5 text-yellow-400" />
                </div>
                <h3 className="text-lg font-semibold text-white">Areas for Improvement</h3>
              </div>
              <ul className="space-y-3">
                {feedback.areasForImprovement.map((area, index) => (
                  <motion.li 
                    key={index}
                    className="flex items-start gap-3 text-gray-300"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 + index * 0.1 }}
                  >
                    <TrendingUp className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                    {area}
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          )}
        </div>

        {/* Action Buttons */}
        <motion.div 
          className="flex flex-col sm:flex-row gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.6 }}
        >
          <motion.div 
            className="flex-1"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Link
              href="/"
              className="w-full inline-flex items-center justify-center gap-3 px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-medium rounded-xl transition-all duration-200 border border-white/20 backdrop-blur-sm group"
            >
              <Home className="w-5 h-5 group-hover:-translate-x-1 transition-transform duration-200" />
              <span>Back to Dashboard</span>
            </Link>
          </motion.div>

          <motion.div 
            className="flex-1"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Link
              href={`/interview/${id}`}
              className="w-full inline-flex items-center justify-center gap-3 px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 border border-white/20 backdrop-blur-sm group"
            >
              <RotateCcw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-300" />
              <span>Retake Interview</span>
            </Link>
          </motion.div>
        </motion.div>
      </div>

      {/* Floating elements */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-full blur-xl animate-float" />
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-full blur-xl animate-float-delayed" />
    </div>
  );
};

export default Feedback;
