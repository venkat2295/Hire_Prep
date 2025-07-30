import { redirect } from "next/navigation";
import { Play, Clock, Target, CheckCircle2, User2, Code2, Brain } from "lucide-react";

import Agent from "@/components/Agent";

import {
  getFeedbackByInterviewId,
  getInterviewById,
} from "@/lib/actions/general.action";
import { getCurrentUser } from "@/lib/actions/auth.action";
import DisplayTechIcons from "@/components/DisplayTechIcons";

const InterviewDetails = async ({ params }: RouteParams) => {
  const { id } = await params;

  const user = await getCurrentUser();

  const interview = await getInterviewById(id);
  if (!interview) redirect("/");

  const feedback = await getFeedbackByInterviewId({
    interviewId: id,
    userId: user?.id || "",
  });

  const getTypeConfig = (type: string) => {
    const configs = {
      Behavioral: { icon: User2, color: "from-orange-500 to-red-500" },
      Mixed: { icon: Brain, color: "from-purple-500 to-pink-500" },
      Technical: { icon: Code2, color: "from-blue-500 to-cyan-500" },
    };
    return configs[type as keyof typeof configs] || { icon: Target, color: "from-indigo-500 to-purple-500" };
  };

  const typeConfig = getTypeConfig(interview.type);
  const TypeIcon = typeConfig.icon;

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/10 via-purple-900/5 to-pink-900/10" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.1)_0%,_transparent_50%)]" />
      
      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header Section */}
        <div 
          className="mb-8 animate-in fade-in-0 slide-in-from-top-4 duration-600"
        >
          {/* Interview Title Card */}
          <div 
            className="glass-card p-6 mb-6 hover:-translate-y-0.5 transition-transform duration-200"
          >
            <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
              {/* Left side - Interview info */}
              <div className="flex flex-col md:flex-row gap-4 items-start md:items-center flex-1">
                {/* Avatar and Title */}
                <div className="flex items-center gap-4">
                  <div 
                    className="relative hover:scale-110 hover:rotate-1 transition-transform duration-200"
                  >
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${typeConfig.color} p-[2px] shadow-xl`}>
                      <div className="w-full h-full rounded-2xl bg-black/20 backdrop-blur-sm flex items-center justify-center">
                        <TypeIcon className="w-8 h-8 text-white" />
                      </div>
                    </div>
                    <div className={`absolute -inset-1 bg-gradient-to-r ${typeConfig.color} rounded-2xl blur opacity-30 animate-pulse`} />
                  </div>

                  <div>
                    <h1 
                      className="text-2xl md:text-3xl font-bold text-white capitalize mb-2 animate-in fade-in-0 duration-500 delay-200"
                    >
                      {interview.role} Interview
                    </h1>
                    
                    <div 
                      className="flex items-center gap-2 text-sm text-gray-300 animate-in fade-in-0 duration-500 delay-300"
                    >
                      <Clock className="w-4 h-4 text-blue-400" />
                      <span>Estimated: 15-20 minutes</span>
                    </div>
                  </div>
                </div>

                {/* Tech Stack */}
                <div
                  className="md:ml-8 animate-in fade-in-0 slide-in-from-left-5 duration-500 delay-400"
                >
                  <DisplayTechIcons techStack={interview.techstack} />
                </div>
              </div>

              {/* Right side - Type badge and status */}
              <div className="flex flex-col items-end gap-3">
                <div
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-gradient-to-r ${typeConfig.color} text-white shadow-lg backdrop-blur-sm border border-white/20 hover:scale-105 transition-transform duration-200`}
                >
                  <TypeIcon className="w-4 h-4" />
                  {interview.type}
                </div>

                {feedback && (
                  <div
                    className="flex items-center gap-2 text-sm text-green-400 animate-in zoom-in-50 duration-300 delay-500"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Completed</span>
                  </div>
                )}
              </div>
            </div>

            {/* Progress indicator for questions */}
            <div 
              className="mt-6 pt-6 border-t border-white/10 animate-in fade-in-0 slide-in-from-bottom-5 duration-500 delay-600"
            >
              <div className="flex items-center justify-between text-sm text-gray-300 mb-2">
                <span>Interview Questions</span>
                <span>{interview.questions?.length || 0} questions</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2 backdrop-blur-sm">
                <div 
                  className={`h-full bg-gradient-to-r ${typeConfig.color} rounded-full transition-all duration-1000 delay-800 ${feedback ? 'w-full' : 'w-0'}`}
                />
              </div>
            </div>
          </div>

          {/* Action prompt */}
          {!feedback && (
            <div
              className="text-center mb-8 animate-in fade-in-0 slide-in-from-bottom-5 duration-500 delay-700"
            >
              <div 
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-full text-green-400 border border-green-400/30 backdrop-blur-sm hover:scale-105 transition-transform duration-200"
              >
                <Play className="w-5 h-5" />
                <span className="font-medium">Ready to start your interview?</span>
              </div>
            </div>
          )}
        </div>

        {/* Agent Component */}
        <div
          className="animate-in fade-in-0 slide-in-from-bottom-10 duration-600 delay-800"
        >
          <Agent
            userName={user?.name || "User"}
            userId={user?.id}
            interviewId={id}
            type="interview"
            questions={interview.questions}
            feedbackId={feedback?.id}
          />
        </div>
      </div>

      {/* Floating elements */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-full blur-xl animate-float" />
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-full blur-xl animate-float-delayed" />
    </div>
  );
};

export default InterviewDetails;
