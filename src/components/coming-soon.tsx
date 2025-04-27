"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Star } from "lucide-react";

interface ComingSoonProps {
  title?: string;
  description?: string;
  className?: string;
}

export function ComingSoon({
  title = "Exciting Features Coming Soon",
  description = "We're working hard to bring you these amazing new features. Stay tuned for updates!",
  className,
}: ComingSoonProps) {
  return (
    <div className={cn("relative flex h-[30vh] w-full items-center justify-center overflow-hidden rounded-xl", className)}>
      {/* Blurred background elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Large blurred circles */}
        <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-blue-200/20 blur-3xl dark:bg-blue-900/20" />
        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-purple-200/20 blur-3xl dark:bg-purple-900/20" />
        <div className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pink-200/10 blur-3xl dark:bg-pink-900/10" />

        {/* Floating blurred items */}
        {Array.from({ length: 8 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute h-8 w-8 rounded-md bg-primary/10 blur-md dark:bg-primary/20"
            initial={{
              x: Math.random() * 100 - 50 + "%",
              y: Math.random() * 100 - 50 + "%",
              opacity: 0.3 + Math.random() * 0.4,
              scale: 0.8 + Math.random() * 0.6,
            }}
            animate={{
              y: [Math.random() * 100 - 50 + "%", Math.random() * 100 - 50 + "%", Math.random() * 100 - 50 + "%"],
              x: [Math.random() * 100 - 50 + "%", Math.random() * 100 - 50 + "%", Math.random() * 100 - 50 + "%"],
              rotate: [0, 180, 360],
            }}
            transition={{
              duration: 20 + Math.random() * 30,
              repeat: Number.POSITIVE_INFINITY,
              ease: "linear",
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 mx-auto max-w-3xl px-4 text-center">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <Badge className="mb-4 px-3 py-1 text-sm font-medium">
            <Star className="mr-1 h-3.5 w-3.5" />
            Coming Soon
          </Badge>
        </motion.div>

        <motion.h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
          {title}
        </motion.h2>

        <motion.p className="text-lg text-muted-foreground sm:text-xl" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }}>
          {description}
        </motion.p>
      </div>
    </div>
  );
}
