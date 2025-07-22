"use client"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { toast } from "sonner"
import FormField from "./FormField"
import { useRouter } from "next/navigation"
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth"
import { auth } from "@/firebase/client"
import { signIn, signUp } from "@/lib/actions/auth.action"



type FormType = "signin" | "signup"

interface AuthFormProps {
  type: FormType;
}

const authFormSchema = (type: FormType) => {
  return z.object({
    name:type === "signup" ? z.string().min(3):z.string().optional(),
    email: z.string().email(),
    password: z.string().min(3),
  })
}



const AuthForm = ({ type }: AuthFormProps) => {
  const router = useRouter()
  const formSchema = authFormSchema(type)
   const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  })
 

  async function onSubmit(values: z.infer<typeof formSchema>) {
   try{
       if(type==='signup'){
        const {name,email,password} = values
        const userCredentials = await createUserWithEmailAndPassword(auth,email,password)
        const result = await signUp({uid:userCredentials.user.uid,name:name!,email,password})
        if(!result?.success){
          toast.error(result?.message)
          return;
        }
        toast.success("Account created successfully!")
        router.push("/signin")
       }else{
        const {email,password} = values
        const userCredentials = await signInWithEmailAndPassword(auth,email,password);
        const idToken = await userCredentials.user.getIdToken();
        if(!idToken){
          toast.error("Failed to get user token. Please try again.")
          return;
        }
        await signIn({email, idToken});
        toast.success("Signed in successfully!")
        router.push("/")
       }
   }catch (error) {
    console.log(error);
    toast.error(`Something went wrong: ${error}`);
   }
    console.log(values)
  }
  const isSignIn = type === "signin"
  return (
    <div className="card-border lg:min-w-[566px] ">
      <div className="flex flex-col gap-6 card py-14 px-10">
        <div className="flex flex-row gap-2 justify-center">
          <Image src="/logo.svg" alt="Logo" height={32} width={38} style={{ width: '38px', height: 'auto' }} />
          <h2 className="text-primary-100">PrepWise</h2>
        </div>
        <h3>Practice job interview with AI</h3>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="w-full space-y-6 mt-4 form">
            {!isSignIn && (
              <FormField
                control={form.control}
                name="name"
                label="Name"
                placeholder="Enter your name"
              />
            )}
            
            <FormField
              control={form.control}
              name="email"
              label="Email"
              placeholder="Enter your email"
              type="email"
            />

            <FormField
              control={form.control}
              name="password"
              label="Password"
              placeholder="Enter your password"
              type="password"
            />

            <Button type="submit" className="btn">
              {isSignIn ? "Sign In" : "Create Account"}
            </Button>
          </form>
        </Form>
        
        <p className="text-center">
          {isSignIn ? 'No account? ' : 'Already have an account? '}
          <Link href={isSignIn ? "/signup" : "/signin"} className="font-bold text-primary-200 ml-1">
            {isSignIn ? "Sign up" : "Sign in"}
          </Link>
        </p>
      </div>
    </div>
  )
}

export default AuthForm
