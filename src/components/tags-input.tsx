"use client";

import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import type React from "react";
import { useRef, useState, type KeyboardEvent } from "react";

interface TagInputProps {
  value: string[];
  onChange: (value: string[]) => void;
  maxTags?: number;
  maxLength?: number;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  onBlur?: () => void;
}

export function TagInput({ value = [], onChange, maxTags = 10, maxLength = 20, placeholder = "Add tag...", disabled = false, className, onBlur }: TagInputProps) {
  const [inputValue, setInputValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Focus the input when clicking on the container
  const handleContainerClick = () => {
    if (!disabled && inputRef.current) {
      inputRef.current.focus();
    }
  };

  // Handle input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;

    // Clear error when user starts typing
    if (error) setError(null);

    // Enforce character limit
    if (newValue.length <= maxLength) {
      setInputValue(newValue);
    } else {
      setError(`Tags must be ${maxLength} characters or less`);
    }
  };

  // Add a tag when Enter is pressed
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // If Enter is pressed and there's input value
    if (e.key === "Enter" && inputValue.trim()) {
      e.preventDefault();

      // Check if tag already exists
      if (value.includes(inputValue.trim())) {
        setError("This tag already exists");
        return;
      }

      // Check max tags limit
      if (value.length >= maxTags) {
        setError(`Maximum ${maxTags} tags allowed`);
        return;
      }

      // Check tag length
      if (inputValue.length > maxLength) {
        setError(`Tags must be ${maxLength} characters or less`);
        return;
      }

      // Add the tag
      onChange([...value, inputValue.trim()]);
      setInputValue("");
      setError(null);
    }

    // Remove the last tag when Backspace is pressed and input is empty
    if (e.key === "Backspace" && !inputValue && value.length > 0) {
      const newTags = [...value];
      newTags.pop();
      onChange(newTags);
    }
  };

  // Remove a specific tag
  const removeTag = (tagToRemove: string) => {
    const newTags = value.filter((tag) => tag !== tagToRemove);
    onChange(newTags);

    // Clear error when a tag is removed
    if (error?.includes("Maximum")) {
      setError(null);
    }
  };

  // Handle blur event
  const handleBlur = () => {
    // Add the current input value as a tag if it exists
    if (inputValue.trim()) {
      // Only add if it doesn't exist and we're not at the limit
      if (!value.includes(inputValue.trim()) && value.length < maxTags) {
        onChange([...value, inputValue.trim()]);
      }
      setInputValue("");
    }

    if (onBlur) onBlur();
  };

  return (
    <div className="space-y-2">
      <div
        ref={containerRef}
        className={cn(
          "box-border flex flex-wrap rounded-md border focus-within:outline-none focus-within:ring-1 focus-within:ring-ring",
          disabled && "cursor-not-allowed opacity-50",
          error && "border-destructive",
          className,
        )}
        onClick={handleContainerClick}
      >
        {!!value.length && (
          <div className="flex flex-wrap items-center gap-2 pl-2">
            {value.map((tag) => (
              <Badge key={tag} variant="secondary" className="px-2 py-1 text-xs">
                {tag}
                {!disabled && (
                  <button
                    type="button"
                    className="ml-1 text-muted-foreground hover:text-foreground"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeTag(tag);
                    }}
                    aria-label={`Remove ${tag} tag`}
                  >
                    <X size={14} />
                  </button>
                )}
              </Badge>
            ))}
          </div>
        )}

        {/* Input for new tags */}
        {(!maxTags || value.length < maxTags) && (
          <Input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
            placeholder={value.length === 0 ? placeholder : ""}
            disabled={disabled}
            className="min-w-[120px] flex-1 border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
          />
        )}
      </div>

      {/* Error message */}
      {error && <p className="text-sm text-destructive">{error}</p>}

      {/* Counter */}
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>
          {value.length} of {maxTags} tags
        </span>
        {inputValue && (
          <span>
            {inputValue.length} of {maxLength} characters
          </span>
        )}
      </div>
    </div>
  );
}
