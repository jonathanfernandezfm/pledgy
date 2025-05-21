"use client";

import type React from "react";

import sendFeedback from "@/actions/send-feedback";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Send, X } from "lucide-react";
import { useState, useTransition } from "react";

interface FeedbackFormProps {
  onClose?: () => void;
}

export function FeedbackForm({ onClose }: FeedbackFormProps) {
  const [feedback, setFeedback] = useState("");
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  async function onSubmit(e: React.FormEvent) {
    startTransition(async () => {
      e.preventDefault();

      if (!feedback.trim()) {
        toast({
          title: "Error",
          description: "Please enter some feedback before submitting.",
          variant: "destructive",
        });
        return;
      }

      try {
        await sendFeedback(feedback);

        toast({
          title: "Feedback Sent",
          description: "Thank you for your feedback! We appreciate your input.",
          variant: "default",
        });

        setFeedback("");

        setTimeout(() => {
          if (onClose) onClose();
        }, 1000);
      } catch (error) {
        console.error("Error submitting feedback:", error);

        toast({
          title: "Submission Failed",
          description: "There was a problem sending your feedback. Please try again.",
          variant: "destructive",
        });
      }
    });
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-[100] mx-auto flex w-[98vw] max-w-md rounded-t-lg border bg-background shadow-2xl md:static md:rounded-lg md:border-0 md:bg-transparent md:shadow-none">
      <form onSubmit={onSubmit} className="w-full space-y-4 p-4" style={{ maxWidth: "100vw" }}>
        <div className="flex justify-end md:hidden">
          <button type="button" onClick={onClose} className="p-1 text-muted-foreground hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="space-y-2">
          <Textarea
            placeholder="Share your thoughts, suggestions, or report issues..."
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            className="min-h-[120px] w-full resize-none text-sm"
            disabled={isPending}
          />
        </div>
        <div className="flex flex-col justify-end gap-2 sm:flex-row">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={status === "submitting"} className="w-full sm:w-auto">
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={!feedback.trim() || status === "submitting" || status === "success"} className="w-full min-w-[80px] sm:w-auto">
            {!isPending && (
              <>
                <Send className="mr-1 h-4 w-4" />
                Send
              </>
            )}
            {isPending && (
              <>
                <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                Sending...
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
