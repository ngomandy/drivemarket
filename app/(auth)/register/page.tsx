"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { createClient } from "@/lib/supabase/client";
import { Eye, EyeOff } from "lucide-react";
import { useLocale } from "@/lib/i18n/context";

const schema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["buyer", "seller"]),
  terms: z.boolean().refine((v) => v, "You must accept the terms"),
});

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const { t } = useLocale();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: "buyer", terms: false },
  });

  const role = watch("role");

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: { full_name: data.full_name, role: data.role },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }
    toast.success(t.register.accountCreated);
    router.push("/login");
  };

  const signUpWithGoogle = async () => {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  };

  return (
    <div className="w-full max-w-sm">
      <h1 className="text-2xl font-bold text-center mb-1">{t.register.title}</h1>
      <p className="text-center text-muted-foreground text-sm mb-6">
        {t.register.subtitle}
      </p>

      {/* Role selector */}
      <div className="flex rounded-lg border p-1 mb-6">
        {(["buyer", "seller"] as const).map((r) => (
          <label
            key={r}
            className={`flex-1 text-center rounded-md py-2 text-sm font-medium cursor-pointer transition-colors ${
              role === r ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <input type="radio" {...register("role")} value={r} className="sr-only" />
            {r === "buyer" ? t.register.buyer : t.register.seller}
          </label>
        ))}
      </div>

      <Button type="button" variant="outline" className="w-full gap-2.5 h-11 mb-4" onClick={signUpWithGoogle}>
        <svg className="h-4 w-4" viewBox="0 0 24 24">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
        </svg>
        {t.register.continueWithGoogle}
      </Button>

      <div className="flex items-center gap-3 mb-4">
        <Separator className="flex-1" />
        <span className="text-xs text-muted-foreground">{t.auth.or}</span>
        <Separator className="flex-1" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        <div>
          <Label>{t.register.fullName}</Label>
          <Input {...register("full_name")} placeholder={t.register.fullNamePlaceholder} className="mt-1.5 h-11" />
          {errors.full_name && <p className="text-xs text-destructive mt-1">{errors.full_name.message}</p>}
        </div>
        <div>
          <Label>{t.register.email}</Label>
          <Input {...register("email")} type="email" placeholder={t.register.emailPlaceholder} className="mt-1.5 h-11" />
          {errors.email && <p className="text-xs text-destructive mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <Label>{t.register.password}</Label>
          <div className="relative mt-1.5">
            <Input
              {...register("password")}
              type={showPassword ? "text" : "password"}
              placeholder={t.register.passwordPlaceholder}
              className="pr-10 h-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-destructive mt-1">{errors.password.message}</p>}
        </div>
        <label className="flex items-start gap-2.5 cursor-pointer">
          <input type="checkbox" {...register("terms")} className="mt-0.5 accent-primary" />
          <span className="text-xs text-muted-foreground leading-relaxed">
            {t.register.agree}{" "}
            <Link href="/terms" className="text-primary hover:underline">{t.register.termsOfService}</Link>
            {" "}{t.register.and}{" "}
            <Link href="/privacy" className="text-primary hover:underline">{t.register.privacyPolicy}</Link>
          </span>
        </label>
        {errors.terms && <p className="text-xs text-destructive">{errors.terms.message}</p>}
        <Button type="submit" disabled={loading} className="w-full h-11 font-semibold">
          {loading ? t.register.creating : t.register.createAccount}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground mt-5">
        {t.register.alreadyHaveAccount}{" "}
        <Link href="/login" className="text-primary font-medium hover:underline">{t.register.signIn}</Link>
      </p>
    </div>
  );
}
