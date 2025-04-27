"use client";

import type React from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { useState } from "react";

interface FeedbackFormProps {
  onClose?: () => void;
}

type FeedbackStatus = "idle" | "submitting" | "success" | "error";

export function FeedbackForm({ onClose }: FeedbackFormProps) {
  const [feedback, setFeedback] = useState("");
  const [status, setStatus] = useState<FeedbackStatus>("idle");
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!feedback.trim()) {
      toast({
        title: "Error",
        description: "Please enter some feedback before submitting.",
        variant: "destructive",
      });
      return;
    }

    setStatus("submitting");

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Mock successful submission
      console.log("Feedback submitted:", feedback);
      setStatus("success");

      toast({
        title: "Feedback Sent",
        description: "Thank you for your feedback! We appreciate your input.",
        variant: "default",
      });

      // Reset form after success
      setFeedback("");

      // Close the popover after a short delay
      setTimeout(() => {
        if (onClose) onClose();
      }, 1000);
    } catch (error) {
      console.error("Error submitting feedback:", error);
      setStatus("error");

      toast({
        title: "Submission Failed",
        description: "There was a problem sending your feedback. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Textarea
          placeholder="Share your thoughts, suggestions, or report issues..."
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          className="min-h-[120px] resize-none"
          disabled={status === "submitting" || status === "success"}
        />

        {status === "error" && (
          <div className="flex items-center text-sm text-destructive">
            <AlertCircle className="mr-1 h-4 w-4" />
            Failed to send feedback. Please try again.
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={status === "submitting"}>
          Cancel
        </Button>

        <Button type="submit" size="sm" disabled={!feedback.trim() || status === "submitting" || status === "success"} className="min-w-[80px]">
          {status === "idle" && (
            <>
              <Send className="mr-1 h-4 w-4" />
              Send
            </>
          )}

          {status === "submitting" && (
            <>
              <Loader2 className="mr-1 h-4 w-4 animate-spin" />
              Sending...
            </>
          )}

          {status === "success" && (
            <>
              <CheckCircle2 className="mr-1 h-4 w-4" />
              Sent!
            </>
          )}

          {status === "error" && (
            <>
              <Send className="mr-1 h-4 w-4" />
              Retry
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
