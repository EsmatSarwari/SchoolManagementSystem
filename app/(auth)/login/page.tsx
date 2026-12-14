import { LoginForm } from "@/components/auth/login-form";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { getAuthFeedback } from "@/lib/auth/password-recovery";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ message?: string; error?: string }> }) {
  const { message, error } = await searchParams;
  const feedback = getAuthFeedback(message ?? null, error ?? null);

  return <main className="relative grid min-h-screen place-items-center bg-background p-4 sm:p-6"><ThemeToggle className="absolute right-4 top-4 sm:right-6 sm:top-6" /><section className="w-full max-w-md space-y-8 rounded-lg border bg-card p-6 shadow-sm sm:p-8"><div className="space-y-2"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Jahan School</p><h1 className="text-3xl font-semibold tracking-tight">Sign in to your school account</h1><p className="text-sm leading-6 text-muted-foreground">Use the email address and password provided by your school administrator.</p></div>{feedback ? <p className={feedback.tone === "success" ? "rounded-md border border-emerald-600/30 bg-emerald-500/10 p-3 text-sm leading-6 text-emerald-700 dark:text-emerald-300" : "rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm leading-6 text-destructive"} role="status">{feedback.text}</p> : null}<LoginForm /></section></main>;
}
