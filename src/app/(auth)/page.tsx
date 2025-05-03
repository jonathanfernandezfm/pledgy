import { PatreonIcon } from "@/components/icons/patreon";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import LogoDark from "@/public/logo_dark.svg";
import { auth, signIn } from "@/server/auth";
import { authConfig } from "@/server/auth/config";
import { AuthError } from "next-auth";
import Image from "next/image";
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
          <div className="animate-blob absolute -left-1/2 -top-1/2 z-20 h-full w-full rounded-full bg-purple-600/20 blur-[100px]"></div>
          <div className="animate-blob animation-delay-2000 absolute -bottom-1/2 -right-1/2 z-20 h-full w-full rounded-full bg-blue-600/20 blur-[100px]"></div>

          {/* Medium secondary orbs */}
          <div className="animate-blob animation-delay-4000 absolute -right-1/4 top-1/4 z-20 h-[600px] w-[600px] rounded-full bg-indigo-600/15 blur-[80px]"></div>
          <div className="animate-blob animation-delay-6000 absolute -left-1/4 bottom-1/4 z-20 h-[600px] w-[600px] rounded-full bg-violet-600/15 blur-[80px]"></div>

          {/* Smaller accent orbs */}
          <div className="animate-blob-spin absolute left-1/3 top-1/2 z-20 h-[300px] w-[300px] rounded-full bg-fuchsia-600/5 blur-[60px]"></div>
          <div className="animate-blob-reverse absolute bottom-1/3 right-1/4 z-20 h-[400px] w-[400px] rounded-full bg-blue-600/5 blur-[70px]"></div>

          {/* Dark gradient overlay for better contrast */}
          <div className="absolute inset-0 bg-gradient-to-br from-black via-black/95 to-black/90"></div>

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
                  <Image src={LogoDark} alt="Logo" width={180} height={40} className="h-10 w-auto" />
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
            <CardFooter className="mb-[200px] flex flex-col items-center justify-center text-center sm:mb-[35px]">
              <Button className="w-full max-w-xs bg-gradient-to-r from-[#6A58FFcc] to-[#5081FFcc]" variant="outline" onClick={handleSignIn}>
                <PatreonIcon className="mr-2 h-4 w-4" />
                Login with Patreon
              </Button>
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
