"use client";
import { PatreonIcon } from "@/components/icons/patreon";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import Link from "next/link";
import React, { useState } from "react";

interface LoginCardProps {
  searchParams: { callbackUrl?: string; error?: string };
  handleSignIn: (type: string) => Promise<void>;
}

export function LoginCard({ searchParams, handleSignIn }: LoginCardProps) {
  const [showCard, setShowCard] = useState(false);

  // Update the handleCardClick function to toggle the new card
  const handleCardClick = () => {
    setShowCard(!showCard);
  };

  if (showCard) {
    return (
      <Card className="flex h-dvh w-full flex-col items-center justify-center shadow-lg sm:mb-0 sm:block sm:h-full sm:max-w-md">
        <CardHeader className="space-y-1 text-center">
          <div className="flex items-center justify-center p-4">
            <div className="flex items-center">
              <Logo width={180} height={40} className="h-10" />
            </div>
          </div>
          <CardTitle className="mt-2 text-2xl">Determine your user</CardTitle>
          <CardDescription>Sign in to access your account</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center space-y-6">
          <div className="space-y-2 text-center">
            <p className="text-sm text-muted-foreground">We will request different permissions depending on what content your want to see.</p>
            <p className="text-sm text-muted-foreground">Choose your user type to continue.</p>
            <p className="text-sm text-muted-foreground">
              You can <b className="text-primary">switch</b> user types at any time.
            </p>
          </div>
        </CardContent>

        {/* New footer shown conditionally */}
        <CardFooter className="mb-[200px] flex flex-col items-center justify-center text-center sm:mb-[15px]" style={{ display: showCard ? "block" : "none" }}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button className="w-full max-w-xs bg-gradient-to-r" variant="outline" onClick={() => handleSignIn("subscriber")}>
                Subscriber only
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-center">
                You are subscribed to multiple Patreons <br />
                and you want to see all your content in one place.
              </p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button className="mt-2 w-full max-w-xs bg-gradient-to-r" variant="outline" onClick={() => handleSignIn("creator")}>
                Creator
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-center">
                You are a creator and you want to manage your campaigns <br />
                and deliver content to your subscribers, as well as see your own subscriptions.
              </p>
            </TooltipContent>
          </Tooltip>

          <Link href="" className="mt-4 block text-xs text-muted-foreground hover:text-primary hover:underline" onClick={handleCardClick}>
            Go back
          </Link>
        </CardFooter>
      </Card>
    );
  }

  return (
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
        <Button className="w-full max-w-xs bg-gradient-to-r" variant="outline" onClick={handleCardClick}>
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
  );
}
