import { CHUNK_SIZE } from "@/data/constants";
import { useCallback, useRef, useState } from "react";

export interface UploadStatus {
  id?: string;
  status?: "pending" | "uploading" | "success" | "error";
  progress?: number;
  result?: ItemImage;
  error?: string;
}

export interface ItemImage {
  id: string;
  name: string;
  url: string;
  size: bigint;
  key?: string;
}

// Generate a stable ID for File objects
export function getFileId(file: File): string {
  return `file-${file.name}-${file.size}-${file.lastModified}`;
}

export function useUpload(url: string, { isImage }: { isImage: boolean }) {
  const [uploadStatuses, setUploadStatuses] = useState<Record<string, UploadStatus>>({});
  const uploadedFilesRef = useRef<Set<string>>(new Set());

  // Check if a file has been uploaded or is currently uploading
  const isFileUploaded = useCallback(
    (fileId: string): boolean => {
      return (uploadedFilesRef.current.has(fileId) || (uploadStatuses[fileId] && ["uploading", "success"].includes(uploadStatuses[fileId].status ?? ""))) ?? false;
    },
    [uploadStatuses],
  );

  // Clear upload status for a file
  const clearUploadStatus = useCallback((fileId: string) => {
    setUploadStatuses((prev) => {
      const newStatuses = { ...prev };
      delete newStatuses[fileId];
      return newStatuses;
    });

    uploadedFilesRef.current.delete(fileId);
  }, []);

  const uploadFileParts = useCallback(
    async (
      file: File,
      options?: {
        itemId?: string;
        noSave?: boolean;
      },
    ) => {
      const { itemId, noSave } = options ?? {};
      const fileId = getFileId(file);

      // Skip if already uploaded or currently uploading
      if (isFileUploaded(fileId)) {
        // If already uploaded successfully, return the result
        if (uploadStatuses[fileId]?.status === "success" && uploadStatuses[fileId]?.result) {
          return uploadStatuses[fileId].result;
        }

        return null;
      }

      // Mark as uploading
      setUploadStatuses((prev) => ({
        ...prev,
        [fileId]: {
          id: fileId,
          status: "uploading",
          progress: 0,
        },
      }));

      const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
      const uploadedPartProgress: Record<number, number> = {};

      // Step 1: Start multipart upload (request upload ID)
      const { uploadId, key } = await fetch(`${url}/start`, {
        method: "POST",
        body: JSON.stringify({ fileName: file.name, contentType: file.type, itemId }),
        headers: { "Content-Type": "application/json" },
      }).then((res) => res.json());

      const uploadedParts: { ETag: string; PartNumber: number }[] = [];

      const concurrency = 5;
      let partNumber = 1;

      const uploadPart = async (partNum: number) => {
        const start = (partNum - 1) * CHUNK_SIZE;
        const end = Math.min(start + CHUNK_SIZE, file.size);
        const blob = file.slice(start, end);

        const res = await fetch(`${url}/parts`, {
          method: "POST",
          headers: {
            "x-upload-id": uploadId,
            "x-upload-key": key,
            "x-part-number": partNum.toString(),
          },
          body: blob,
        });

        if (!res.ok) {
          const error = await res.text();
          throw new Error(error || `Failed to upload part ${partNum}`);
        }

        const data = await res.json();
        uploadedParts.push({ ETag: data.ETag, PartNumber: partNum });
        uploadedPartProgress[partNum] = blob.size;

        // update total progress
        const totalLoaded = Object.values(uploadedPartProgress).reduce((a, b) => a + b, 0);
        const percent = Math.floor((totalLoaded / file.size) * 100);
        setUploadStatuses((prev) => ({
          ...prev,
          [fileId]: { ...prev[fileId], progress: percent },
        }));
      };

      const queue: Promise<void>[] = [];

      while (partNumber <= totalChunks) {
        while (queue.length < concurrency && partNumber <= totalChunks) {
          const p = uploadPart(partNumber).finally(() => {
            const index = queue.indexOf(p);
            if (index > -1) queue.splice(index, 1);
          });
          queue.push(p);
          partNumber++;
        }
        await Promise.race(queue);
      }

      await Promise.all(queue);

      const completeResult = await fetch(`${url}/complete`, {
        method: "POST",
        body: JSON.stringify({
          fileName: file.name,
          fileSize: file.size,
          uploadId,
          parts: uploadedParts,
          key,
          type: isImage ? "image" : "file",
          itemId,
          noSave,
        }),
        headers: { "Content-Type": "application/json" },
      }).then((res) => res.json());

      setUploadStatuses((prev) => ({
        ...prev,
        [fileId]: {
          id: fileId,
          status: "success",
          progress: 100,
          result: {
            id: fileId,
            name: file.name,
            url: completeResult.url,
            size: BigInt(file.size),
            key: completeResult.key,
          },
        },
      }));

      // Add to uploaded files set
      uploadedFilesRef.current.add(fileId);

      return {
        id: `${fileId}`,
        name: file.name,
        url: completeResult.url,
        size: BigInt(file.size),
        key: completeResult.key,
      };
    },
    [url, isImage, uploadStatuses, isFileUploaded],
  );

  return { uploadFileParts, uploadStatuses, isFileUploaded, clearUploadStatus };
}
