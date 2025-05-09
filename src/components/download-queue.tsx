"use client";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { useDownloadQueue } from "@/providers/download-queue-provider";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, ChevronDown, ChevronUp, Download, X } from "lucide-react";
import { useState } from "react";

// Types for our download items
export interface DownloadItem {
  id: string;
  filename: string;
  key: string;
  size: number;
  downloadedSize: number;
  progress: number;
  speed: number; // bytes per second
  status: "queued" | "downloading" | "paused" | "completed" | "error";
  error?: string;
  createdAt: Date;
  controller?: AbortController;
}

interface DownloadQueueProps {
  className?: string;
}

export function DownloadQueue({ className }: DownloadQueueProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { downloads, togglePauseDownload, cancelDownload } = useDownloadQueue();

  if (!downloads?.length) return null;

  // Format file size to human-readable format
  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
  };

  // Sort downloads: downloading first, then queued, then completed
  const sortedDownloads = [...downloads].sort((a, b) => {
    // First by status
    const statusOrder = { downloading: 0, queued: 1, paused: 2, error: 3, completed: 4 };
    if (statusOrder[a.status] !== statusOrder[b.status]) {
      return statusOrder[a.status] - statusOrder[b.status];
    }
    // Then by creation date (newest first)
    return b.createdAt.getTime() - a.createdAt.getTime();
  });

  // Count active downloads
  const activeDownloads = downloads.filter((d) => d.status === "downloading" || d.status === "queued").length;

  return (
    <div className={cn("fixed bottom-4 right-4 z-50 w-[500px] rounded-lg border bg-background shadow-lg", className)}>
      {/* Header */}
      <div className={cn("flex items-center justify-between bg-primary p-2 text-primary-foreground", isCollapsed ? "rounded-lg" : "rounded-t-lg")} onClick={() => setIsCollapsed(!isCollapsed)}>
        <div className="flex cursor-pointer items-center gap-2">
          <Download className="h-4 w-4" />
          <span className="font-medium">Downloads</span>
          {activeDownloads > 0 && <span className="ml-1 rounded-full bg-white/20 px-1.5 py-0.5 text-xs">{activeDownloads}</span>}
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-6 w-6 text-primary-foreground hover:bg-primary/80">
            {isCollapsed ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Download list */}
      <AnimatePresence initial={false}>
        {!isCollapsed && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="max-h-[320px] overflow-y-auto p-2">
              {sortedDownloads.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-6 text-center text-muted-foreground">
                  <Download className="mb-2 h-8 w-8" />
                  <p className="text-sm">No downloads in progress</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {sortedDownloads.map((download) => (
                    <div key={download.id} className="rounded-md border bg-card p-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 truncate">
                          {download.status === "completed" ? (
                            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                          ) : download.status === "error" ? (
                            <AlertCircle className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <Download className="h-4 w-4 text-muted-foreground" />
                          )}
                          <span className="truncate text-sm font-medium">{download.filename}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {/* {download.status === "downloading" || download.status === "paused" ? (
                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => togglePauseDownload(download.id)}>
                              {download.status === "paused" ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                            </Button>
                          ) : null} */}
                          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => cancelDownload(download.id)}>
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>

                      <div className="mt-1">
                        <Progress value={download.progress} className="h-1.5" />
                      </div>

                      <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                        <div>
                          {download.status === "completed" ? (
                            <span>Completed</span>
                          ) : download.status === "error" ? (
                            <span>Failed</span>
                          ) : download.status === "paused" ? (
                            <span>Paused</span>
                          ) : (
                            <span>
                              {formatSize(download.downloadedSize)} of {formatSize(download.size)}
                            </span>
                          )}
                        </div>
                        <div>{download.status !== "completed" && download.status !== "error" && <span>{download.progress.toFixed(0)}%</span>}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
