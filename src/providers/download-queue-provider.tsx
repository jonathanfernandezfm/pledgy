"use client";

import type { DownloadItem } from "@/components/download-queue";
import { createContext, useCallback, useContext, useState } from "react";

interface AddFileInput {
  key: string;
  filename: string;
  size: number;
}

interface DownloadQueueContextType {
  downloads: DownloadItem[];
  addDownload: (file: AddFileInput) => void;
  addDownloads: (files: AddFileInput[]) => void;
  updateDownloadProgress: (id: string, progress: number, speed: number) => void;
  togglePauseDownload: (id: string) => void;
  cancelDownload: (id: string) => void;
}

const DownloadQueueContext = createContext<DownloadQueueContextType | undefined>(undefined);

export function DownloadQueueProvider({ children }: { children: React.ReactNode }) {
  const [downloads, setDownloads] = useState<DownloadItem[]>([]);

  const addDownload = useCallback(
    ({ key, filename, size }: AddFileInput) => {
      const id = `download-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      const newDownload: DownloadItem = {
        id,
        filename,
        size,
        key,
        downloadedSize: 0,
        progress: 0,
        speed: 0,
        status: "queued",
        createdAt: new Date(),
      };

      setDownloads((prev) => [...prev, newDownload]);

      // Start the download immediately
      void fetchFileWithProgress(newDownload);
    },
    [setDownloads],
  );

  const addDownloads = useCallback(
    (files: AddFileInput[]) => {
      const newDownloads: DownloadItem[] = files.map(({ key, filename, size }) => ({
        id: `download-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        filename,
        size,
        key,
        downloadedSize: 0,
        progress: 0,
        speed: 0,
        status: "queued",
        createdAt: new Date(),
      }));

      setDownloads((prev: DownloadItem[]) => [...prev, ...newDownloads]);

      // Start the downloads immediately
      newDownloads.forEach((item) => {
        void fetchFileWithProgress(item);
      });
    },
    [setDownloads],
  );

  const updateDownloadProgress = useCallback(
    (id: string, progress: number, speed: number) => {
      setDownloads((prev) =>
        prev.map((download) => {
          if (download.id === id) {
            const downloadedSize = Math.floor((download.size * progress) / 100);
            return {
              ...download,
              progress,
              downloadedSize,
              speed,
              status: progress < 100 ? "downloading" : "completed",
            };
          }
          return download;
        }),
      );
    },
    [setDownloads],
  );

  const togglePauseDownload = useCallback(
    (id: string) => {
      const download = downloads.find((d) => d.id === id);
      if (!download) return;

      if (download.status === "downloading" && download.controller) {
        download.controller.abort();
      } else if (download.status === "paused") {
        void fetchFileWithProgress(download);
      }
    },
    [downloads],
  );

  const cancelDownload = useCallback(
    (id: string) => {
      const download = downloads.find((d) => d.id === id);
      console.log(id, downloads);
      if (download?.controller) download.controller.abort();

      setDownloads((prev) => prev.filter((d) => d.id !== id));
    },
    [downloads],
  );

  const fetchFileWithProgress = async (item: DownloadItem) => {
    const controller = new AbortController();
    const signal = controller.signal;

    // Attach controller to item
    setDownloads((prev) => prev.map((d) => (d.id === item.id ? { ...d, controller, status: "downloading" } : d)));

    try {
      const response = await fetch(`/api/files/${encodeURIComponent(item.key)}`, { signal });
      const reader = response.body?.getReader();
      if (!reader) throw new Error("Failed to read response stream");

      let received = 0;
      const chunks: Uint8Array[] = [];
      const start = Date.now();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          received += value.length;
          const elapsedSeconds = (Date.now() - start) / 1000;
          const progress = (received / item.size) * 100;
          const speed = received / elapsedSeconds;
          updateDownloadProgress(item.id, progress, speed);
        }
      }

      updateDownloadProgress(item.id, 100, 0);
      // You could save the file here using Blob + URL.createObjectURL
      // For example:
      const blob = new Blob(chunks);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = item.filename;
      a.click();
      URL.revokeObjectURL(url);
      setDownloads((prev) => prev.map((download) => (download.id === item.id ? { ...download, status: "completed" } : download)));
    } catch (error) {
      if (signal.aborted) {
        setDownloads((prev) => prev.map((d) => (d.id === item.id ? { ...d, status: "paused", speed: 0 } : d)));
      } else {
        console.error("Download error:", error);
        setDownloads((prev) => prev.map((d) => (d.id === item.id ? { ...d, status: "error", error: "Download failed", speed: 0 } : d)));
      }
    }
  };

  return <DownloadQueueContext.Provider value={{ downloads, addDownload, addDownloads, updateDownloadProgress, togglePauseDownload, cancelDownload }}>{children}</DownloadQueueContext.Provider>;
}

export const useDownloadQueue = () => {
  const context = useContext(DownloadQueueContext);
  if (!context) throw new Error("useDownloadQueue must be used within a DownloadQueueProvider");
  return context;
};
