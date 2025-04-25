import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import LogoDark from "@/public/logo_dark.svg";
import { Home, ShieldAlert } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <div className="p-6">
      <div className="flex min-h-[80vh] items-center justify-center">
        <Card className="w-full max-w-md shadow-lg">
          <CardHeader className="space-y-1 text-center">
            <div className="mb-4 flex justify-center">
              <Image src={LogoDark} alt="Logo" width={180} height={40} className="h-10 w-auto" />
            </div>
            <CardTitle className="text-2xl">Access Forbidden</CardTitle>
            <CardDescription>You don&apos;t have permission to access this resource</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center space-y-6">
            <div className="relative z-10 flex flex-col items-center">
              <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-red-600">
                <ShieldAlert className="h-8 w-8 text-white" />
              </div>
              <span className="text-lg font-bold text-red-800">403</span>
            </div>
            <div className="space-y-2 text-center">
              <p className="text-sm text-muted-foreground">The page or file you&apos;re trying to access is restricted. If you believe this is an error, please contact support.</p>
            </div>
          </CardContent>
          <CardFooter>
            <Button className="w-full" size="lg" asChild variant="outline">
              <Link href="/">
                <Home className="mr-2 h-4 w-4" />
                Return to Pledgy
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
