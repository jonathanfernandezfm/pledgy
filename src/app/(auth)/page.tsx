import { PatreonIcon } from "@/components/icons/patreon";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import LogoDark from "@/public/logo_dark.svg";
import { auth, signIn } from "@/server/auth";
import { authConfig } from "@/server/auth/config";
import { AuthError } from "next-auth";
import Image from "next/image";
import { redirect } from "next/navigation";

export default async function LoginPage(props: { searchParams: Promise<{ callbackUrl: string | undefined }> }) {
  const session = await auth();

  if (session) {
    redirect("/home");
  }

  const handleSignIn = async () => {
    "use server";
    try {
      await signIn(authConfig.providers[0]?.id, {
        redirectTo: (await props.searchParams)?.callbackUrl ?? "",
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
      </div>
      <div className="z-10 p-6">
        <div className="flex min-h-[80vh] items-center justify-center">
          <Card className="w-full max-w-md shadow-lg">
            <CardHeader className="space-y-1 text-center">
              <div className="flex items-center justify-center p-4">
                <div className="flex items-center">
                  <Image src={LogoDark} alt="Logo" width={180} height={40} className="h-10 w-auto" />
                </div>
              </div>
              <CardTitle className="mt-2 text-2xl">Welcome to</CardTitle>
              <CardDescription>Sign in to access your account</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center space-y-6">
              <div className="space-y-2 text-center">
                <p className="text-sm text-muted-foreground">We use Patreon for authentication. No additional credentials required.</p>
              </div>
            </CardContent>
            <CardFooter className="flex justify-center">
              <Button className="w-full max-w-xs" variant="outline" onClick={handleSignIn}>
                <PatreonIcon className="mr-2 h-4 w-4" />
                Login with Patreon
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
