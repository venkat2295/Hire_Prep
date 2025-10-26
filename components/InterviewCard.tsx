"use client";

import dayjs from "dayjs";
import Link from "next/link";
import { useState, useEffect } from "react";
import {
  Calendar,
  Star,
  Target,
  ExternalLink,
  CheckCircle2,
  Code2,
  User2,
  Brain,
} from "lucide-react";

import DisplayTechIcons from "./DisplayTechIcons";

import { cn } from "@/lib/utils";
import { getFeedbackByInterviewId } from "@/lib/actions/general.action";

const InterviewCard = ({
  interviewId,
  userId,
  role,
  type,
  techstack,
  createdAt,
}: InterviewCardProps) => {
  const [feedback, setFeedback] = useState<{
    createdAt?: string;
    totalScore?: number;
    finalAssessment?: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeedback = async () => {
      if (userId && interviewId) {
        try {
          const feedbackData = await getFeedbackByInterviewId({
            interviewId,
            userId,
          });
          setFeedback(feedbackData);
        } catch (error) {
          console.error("Error fetching feedback:", error);
        }
      }
      setLoading(false);
    };

    fetchFeedback();
  }, [interviewId, userId]);

  const normalizedType = /mix/gi.test(type) ? "Mixed" : type;

  const getBadgeConfig = (type: string) => {
    const configs = {
      Behavioral: {
        bg: "gradient-orange",
        text: "text-white",
        icon: User2,
      },
      Mixed: {
        bg: "gradient-purple",
        text: "text-white",
        icon: Brain,
      },
      Technical: {
        bg: "gradient-blue",
        text: "text-white",
        icon: Code2,
      },
      default: {
        bg: "gradient-cyan",
        text: "text-white",
        icon: Target,
      },
    };
    return configs[type as keyof typeof configs] || configs.default;
  };

  const badgeConfig = getBadgeConfig(normalizedType);

  const formattedDate = dayjs(
    feedback?.createdAt || createdAt || Date.now()
  ).format("MMM D, YYYY");

  const getScoreColor = (score: number | undefined) => {
    if (!score) return "text-gray-400";
    if (score >= 80) return "text-green-400";
    if (score >= 60) return "text-yellow-400";
    return "text-red-400";
  };

  if (loading) {
    return (
      <div className="glass-card w-[380px] max-sm:w-full min-h-[420px] animate-pulse overflow-hidden">
        <div className="relative h-full p-6 flex flex-col">
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent animate-pulse" />
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-transparent border-t-white/40" />
          </div>
        </div>
      </div>
    );
  }

  const BadgeIcon = badgeConfig.icon;

  return (
    <div className="glass-card w-[380px] max-sm:w-full min-h-[420px] overflow-hidden group hover:-translate-y-2 hover:scale-105 transition-all duration-300">
      {/* Background Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      {/* Content */}
      <div className="relative h-full p-6 flex flex-col">
        {/* Header with Badge */}
        <div className="flex justify-between items-start mb-6">
          <div className="flex-1">
            <div
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium hover:scale-105 transition-transform duration-200",
                badgeConfig.bg,
                badgeConfig.text,
                "shadow-lg backdrop-blur-sm border border-white/20"
              )}
            >
              <BadgeIcon className="w-4 h-4" />
              {normalizedType}
            </div>
          </div>

          {/* Avatar/Cover with modern styling */}
          <div className="relative hover:scale-110 hover:rotate-3 transition-all duration-200">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-[2px] shadow-xl">
              <div className="w-full h-full rounded-2xl bg-black/20 backdrop-blur-sm flex items-center justify-center">
                <BadgeIcon className="w-8 h-8 text-white" />
              </div>
            </div>
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl blur opacity-30 group-hover:opacity-70 transition-opacity duration-300" />
          </div>
        </div>

        {/* Interview Title */}
        <h3 className="text-xl font-bold text-white mb-4 capitalize leading-tight">
          <span className="bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
            {role} Interview
          </span>
        </h3>

        {/* Stats Row */}
        <div className="flex items-center gap-6 mb-6">
          <div className="flex items-center gap-2 text-sm text-gray-300 hover:scale-105 transition-transform duration-200">
            <div className="p-1.5 rounded-lg bg-white/10 backdrop-blur-sm">
              <Calendar className="w-4 h-4 text-blue-400" />
            </div>
            <span>{formattedDate}</span>
          </div>

          <div className="flex items-center gap-2 text-sm hover:scale-105 transition-transform duration-200">
            <div className="p-1.5 rounded-lg bg-white/10 backdrop-blur-sm">
              <Star
                className={cn("w-4 h-4", getScoreColor(feedback?.totalScore))}
                fill="currentColor"
              />
            </div>
            <span className={getScoreColor(feedback?.totalScore)}>
              {feedback?.totalScore || "---"}/100
            </span>
          </div>
        </div>

        {/* Description */}
        <p className="text-gray-300 text-sm leading-relaxed line-clamp-3 mb-6 flex-1">
          {feedback?.finalAssessment ||
            "You haven't taken this interview yet. Take it now to improve your skills and get detailed feedback."}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between mt-auto">
          <DisplayTechIcons techStack={techstack} />

          <div className="hover:scale-105 active:scale-95 transition-transform duration-200">
            <Link
              href={
                feedback
                  ? `/interview/${interviewId}/feedback`
                  : `/interview/${interviewId}`
              }
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 border border-white/20 backdrop-blur-sm group/btn"
            >
              <span>{feedback ? "View Feedback" : "Start Interview"}</span>
              <ExternalLink className="w-4 h-4 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform duration-200" />
            </Link>
          </div>
        </div>

        {/* Completion indicator for completed interviews */}
        {feedback && (
          <div className="absolute top-4 right-4 animate-in scale-in-50 duration-300">
            <div className="p-2 rounded-full bg-green-500/20 backdrop-blur-sm border border-green-400/30">
              <CheckCircle2 className="w-5 h-5 text-green-400" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InterviewCard;
