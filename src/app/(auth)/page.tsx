import { PatreonIcon } from "@/components/icons/patreon";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { auth, signIn } from "@/server/auth";
import { authConfig } from "@/server/auth/config";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";

export default async function LoginPage(props: {
  searchParams: Promise<{ callbackUrl: string | undefined }>;
}) {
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

      <Card className="z-10 mx-4 w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
          <CardDescription>
            Sign in to your library using Patreon
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center">
          <Button
            className="w-full max-w-xs"
            variant="outline"
            onClick={handleSignIn}
          >
            <PatreonIcon className="mr-2 h-4 w-4" />
            Login with Patreon
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
