"use client";

import type React from "react";

import sendFeedback from "@/actions/send-feedback";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Send } from "lucide-react";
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
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Textarea
          placeholder="Share your thoughts, suggestions, or report issues..."
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          className="min-h-[120px] resize-none"
          disabled={isPending}
        />
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={status === "submitting"}>
          Cancel
        </Button>

        <Button type="submit" size="sm" disabled={!feedback.trim() || status === "submitting" || status === "success"} className="min-w-[80px]">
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
  );
}
