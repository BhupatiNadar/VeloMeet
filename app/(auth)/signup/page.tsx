
import AuthVisual from "@/components/auth/AuthVisual";
import SignupForm from "@/components/auth/SignupForm";
import { redirectIfAuthenticated } from "@/lib/auth-guard";

export default async function SignupPage() {
  await redirectIfAuthenticated();
  return (
    <main className="min-h-screen bg-[#080d1b] p-4 md:p-6">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-7xl grid-cols-1 overflow-hidden rounded-3xl border border-white/10 bg-[#0c1425] md:grid-cols-2">
        <AuthVisual mode="signup" />

        <section className="flex items-center justify-center px-6 py-10 md:px-12">
          <SignupForm />
        </section>
      </div>
    </main>
  );
}
