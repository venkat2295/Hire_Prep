import Link from "next/link";
import { ReactNode } from "react";
import { redirect } from "next/navigation";
import { UserCircle, Sparkles } from "lucide-react";

import { isAuthenticated } from "@/lib/actions/auth.action";

const Layout = async ({ children }: { children: ReactNode }) => {
  const isUserAuthenticated = await isAuthenticated();
  if (!isUserAuthenticated) redirect("/sign-in");

  return (
    <div className="min-h-screen bg-mesh bg-dots relative">
      {/* Background Gradient Overlay */}
      <div className="fixed inset-0 bg-gradient-to-br from-purple-900/20 via-blue-900/10 to-pink-900/20 pointer-events-none"></div>

      {/* Main Content */}
      <div className="relative z-10 root-layout">
        <nav className="glass p-4 rounded-2xl mb-8 animate-slide-up">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="flex items-center gap-3 hover-glow group"
            >
              <div className="relative">
                <div className="absolute inset-0 gradient-purple rounded-full blur-sm animate-pulse-glow"></div>
                <div className="relative gradient-purple p-2 rounded-full">
                  <Sparkles className="w-6 h-6 text-white animate-float" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-gradient-purple animate-shimmer">
                HirePrep
              </h2>
            </Link>

            <div className="flex items-center gap-4">
              <div className="glass-dark p-2 rounded-full hover-lift">
                <UserCircle className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </nav>

        <main className="animate-slide-up delay-200">{children}</main>
      </div>
    </div>
  );
};

export default Layout;
