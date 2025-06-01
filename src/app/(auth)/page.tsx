import { PatreonIcon } from "@/components/icons/patreon";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { auth, signIn } from "@/server/auth";
import { authConfig } from "@/server/auth/config";
import { AuthError } from "next-auth";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function LoginPage(props: { searchParams: Promise<{ callbackUrl: string | undefined; error: string | undefined }> }) {
  const session = await auth();
  const searchParams = await props.searchParams;

  if (session) {
    redirect("/home");
  }

  const handleSignIn = async () => {
    "use server";
    try {
      await signIn(authConfig.providers[0]?.id, {
        redirectTo: searchParams?.callbackUrl ?? "",
      });
    } catch (error) {
      if (error instanceof AuthError) {
        // return redirect(`${SIGNIN_ERROR_URL}?error=${error.type}`);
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
          <Card className="flex h-dvh w-full flex-col items-center justify-center shadow-lg sm:mb-0 sm:block sm:h-full sm:max-w-md">
            <CardHeader className="space-y-1 text-center">
              <div className="flex items-center justify-center p-4">
                <div className="flex items-center">
                  <Logo width={180} height={40} className="h-10" />
                </div>
              </div>
              <CardTitle className="mt-2 text-2xl">Welcome</CardTitle>
              <CardDescription>Sign in to access your account</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center space-y-6">
              <div className="space-y-2 text-center">
                <p className="text-sm text-muted-foreground">We use Patreon for authentication. No additional credentials required.</p>
              </div>
            </CardContent>
            <CardFooter className="mb-[200px] flex flex-col items-center justify-center text-center sm:mb-[15px]">
              <Button className="w-full max-w-xs bg-gradient-to-r" variant="outline" onClick={handleSignIn}>
                <PatreonIcon className="mr-2 h-4 w-4" />
                Login with Patreon
              </Button>
              <Link href={`https://www.patreon.com`} className="mt-4 text-xs text-muted-foreground hover:text-primary hover:underline">
                Go back to Patreon
              </Link>
              {searchParams.error && (
                <p className="mt-4 text-sm text-red-500">
                  We encountered an error while trying to sign you in. <br />
                  Please try again.
                </p>
              )}
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
