"use client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useClipboard } from "react-haiku";

export function PledgyCopy() {
  const clipboard = useClipboard({ timeout: 2000 });
  const { toast } = useToast();

  const handleClick = async () => {
    clipboard.copy("https://pledgy.app");
    toast({
      title: "Link to Pledgy copied",
      description: "Share the link with your favourite creators!",
      variant: "default",
      duration: 3000,
    });
  };

  return (
    <Button variant={"link"} className="px-1 text-primary underline" onClick={handleClick}>
      Pledgy
    </Button>
  );
}
