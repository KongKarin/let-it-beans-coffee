import SignupForm from "@/components/auth/SignupForm";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "@/i18n/routing";

interface Props {
  params: Promise<{ locale: string }>;
}

export default async function SignupPage({ params }: Props) {
  const { locale } = await params;
  const session = await getServerSession(authOptions);

  if (session) {
    redirect({ href: "/profile", locale });
  }

  return (
    <div 
      className="fixed inset-0 top-16 z-40 flex items-center justify-center px-4 sm:px-6 lg:px-8 bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: `url('https://images.unsplash.com/photo-1511537190424-bbbab87ac5eb?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')` }}
    >
      <div className="absolute inset-0 bg-black/20" /> {/* Subtle overlay for better text contrast */}
      <div className="relative z-10 w-full max-w-sm">
        <SignupForm />
      </div>
    </div>
  );
}
