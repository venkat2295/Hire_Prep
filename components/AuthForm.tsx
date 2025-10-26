"use client";

import { z } from "zod";
import Link from "next/link";
import { toast } from "sonner";
import { auth } from "@/firebase/client";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Sparkles, ArrowRight, Shield } from "lucide-react";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";

import { Form } from "@/components/ui/form";

import { signIn, signUp } from "@/lib/actions/auth.action";
import FormField from "./FormField";

const authFormSchema = (type: FormType) => {
  return z.object({
    name: type === "sign-up" ? z.string().min(3) : z.string().optional(),
    email: z.string().email(),
    password: z.string().min(3),
  });
};

const AuthForm = ({ type }: { type: FormType }) => {
  const router = useRouter();

  const formSchema = authFormSchema(type);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      if (type === "sign-up") {
        const { name, email, password } = data;

        const userCredential = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

        const result = await signUp({
          uid: userCredential.user.uid,
          name: name!,
          email,
          password,
        });

        if (!result.success) {
          toast.error(result.message);
          return;
        }

        toast.success("Account created successfully. Please sign in.");
        router.push("/sign-in");
      } else {
        const { email, password } = data;

        const userCredential = await signInWithEmailAndPassword(
          auth,
          email,
          password
        );

        const idToken = await userCredential.user.getIdToken();
        if (!idToken) {
          toast.error("Sign in Failed. Please try again.");
          return;
        }

        const result = await signIn({
          email,
          idToken,
        });

        if (result && !result.success) {
          toast.error(result.message || "Sign in failed.");
          return;
        }

        toast.success("Signed in successfully.");

        // Force a page refresh to ensure proper authentication state
        window.location.href = "/";
      }
    } catch (error) {
      console.log(error);
      toast.error(`There was an error: ${error}`);
    }
  };

  const isSignIn = type === "sign-in";

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/20 via-purple-900/20 to-pink-900/20" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(99,102,241,0.1)_0%,_transparent_50%)]" />

      <div className="glass-card w-full max-w-md overflow-hidden relative animate-in fade-in slide-in-from-bottom-4 duration-500">
        {/* Header */}
        <div className="text-center mb-8 relative animate-in fade-in slide-in-from-top-4 duration-500 delay-200">
          {/* Logo */}
          <div className="inline-flex items-center gap-3 mb-6 hover:scale-105 transition-transform duration-200">
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Sparkles className="w-7 h-7 text-white" />
              </div>
              <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl blur opacity-30 animate-pulse" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              HirePrep
            </h1>
          </div>

          <h2 className="text-xl font-semibold text-white mb-2 animate-in fade-in duration-500 delay-300">
            {isSignIn ? "Welcome Back!" : "Join HirePrep"}
          </h2>

          <p className="text-gray-300 text-sm animate-in fade-in duration-500 delay-400">
            {isSignIn
              ? "Sign in to continue your interview mastery journey"
              : "Master your interviews with AI-powered practice"}
          </p>
        </div>

        {/* Form */}
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-300">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-6"
            >
              {!isSignIn && (
                <div className="animate-in fade-in slide-in-from-left-4 duration-300 delay-400">
                  <FormField
                    control={form.control}
                    name="name"
                    label="Full Name"
                    placeholder="Enter your full name"
                    type="text"
                  />
                </div>
              )}

              <div
                className={`animate-in fade-in slide-in-from-left-4 duration-300 ${
                  isSignIn ? "delay-[400ms]" : "delay-[500ms]"
                }`}
              >
                <FormField
                  control={form.control}
                  name="email"
                  label="Email Address"
                  placeholder="Enter your email"
                  type="email"
                />
              </div>

              <div
                className={`animate-in fade-in slide-in-from-left-4 duration-300 ${
                  isSignIn ? "delay-[500ms]" : "delay-[600ms]"
                }`}
              >
                <FormField
                  control={form.control}
                  name="password"
                  label="Password"
                  placeholder="Enter your password"
                  type="password"
                />
              </div>

              <div
                className={`animate-in fade-in slide-in-from-bottom-4 duration-300 ${
                  isSignIn ? "delay-[600ms]" : "delay-[700ms]"
                }`}
              >
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-white/20 backdrop-blur-sm group flex items-center justify-center gap-2 hover:scale-105 hover:-translate-y-0.5 active:scale-95"
                >
                  <span>{isSignIn ? "Sign In" : "Create Account"}</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-200" />
                </button>
              </div>
            </form>
          </Form>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center animate-in fade-in duration-500 delay-800">
          <p className="text-gray-300 text-sm">
            {isSignIn ? "Don't have an account?" : "Already have an account?"}
            <Link
              href={!isSignIn ? "/sign-in" : "/sign-up"}
              className="ml-2 font-semibold text-transparent bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text hover:from-indigo-300 hover:to-purple-300 transition-all duration-200"
            >
              {!isSignIn ? "Sign In" : "Sign Up"}
            </Link>
          </p>

          <div className="flex items-center justify-center gap-2 mt-4 text-xs text-gray-500 hover:scale-105 transition-transform duration-200">
            <Shield className="w-4 h-4" />
            <span>Secured with end-to-end encryption</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthForm;
