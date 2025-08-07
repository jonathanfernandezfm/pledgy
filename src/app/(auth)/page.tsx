import { auth, signIn } from "@/server/auth";
import { authConfig } from "@/server/auth/config";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { LoginCard } from "@/components/login-card";
import { TooltipProvider } from "@/components/ui/tooltip";

export default async function LoginPage(props: { searchParams: Promise<{ callbackUrl: string | undefined; error: string | undefined }> }) {
  const session = await auth();
  const searchParams = await props.searchParams;

  if (session) {
    redirect("/home");
  }

  const handleSignIn = async (type: string) => {
    "use server";
    try {
      await signIn(
        "patreon",
        {
          redirectTo: searchParams?.callbackUrl ?? "",
        },
        {
          scope:
            type === "subscriber"
              ? "campaigns identity identity.memberships identity[email]"
              : "campaigns identity.memberships identity[email] campaigns.members identity campaigns.members[email] campaigns.members.address",
        },
      );
    } catch (error) {
      if (error instanceof AuthError) {
        console.log(error);
      }

      throw error;
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-black/50 backdrop-blur-md" />
        <div className="absolute inset-0 z-20 overflow-hidden">
          {/* Large primary orbs */}
          <div className="animate-blob absolute -left-1/2 -top-1/2 z-20 h-full w-full rounded-full bg-[hsl(var(--primary))]/20 blur-[100px]"></div>
          <div className="animate-blob animation-delay-2000 absolute -bottom-1/2 -right-1/2 z-20 h-full w-full rounded-full bg-[hsl(var(--accent))]/20 blur-[100px]"></div>
          {/* Optional: Add a third orb for more vibrancy */}
          <div className="animate-blob animation-delay-4000 absolute -top-1/3 left-1/4 z-20 h-2/3 w-2/3 rounded-full bg-[hsl(var(--secondary))]/20 blur-[80px]"></div>

          {/* Dark gradient overlay for better contrast */}
          <div className="absolute inset-0 bg-gradient-to-br from-[hsl(var(--background))] via-[hsl(var(--primary))]/30 to-[hsl(var(--accent))]/20"></div>

          {/* Ultra subtle noise texture */}
          <div className="bg-noise absolute inset-0 opacity-[0.015]"></div>
        </div>
      </div>
      <div className="z-10 sm:p-6">
        <div className="flex items-center justify-center sm:min-h-[80vh]">
          <TooltipProvider>
            <LoginCard handleSignIn={handleSignIn} searchParams={searchParams} />
          </TooltipProvider>
        </div>
      </div>
    </div>
  );
}
