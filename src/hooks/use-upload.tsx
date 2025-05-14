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
  size: number;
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
    async (file: File, itemId?: string) => {
      const fileId = getFileId(file);

      console.log("Uploading file:", fileId, file, uploadStatuses, isFileUploaded(fileId));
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
      let uploadedBytes = 0;
      const uploadPromises: Promise<any>[] = [];

      // Step 1: Start multipart upload (request upload ID)
      const { uploadId, key } = await fetch("/api/files/upload/part", {
        method: "POST",
        body: JSON.stringify({ fileName: file.name, contentType: file.type, itemId }),
        headers: { "Content-Type": "application/json" },
      }).then((res) => res.json());

      const uploadedParts: { ETag: string | null; PartNumber: number }[] = [];

      // Step 2: Split file into chunks and upload each one
      for (let partNumber = 1; partNumber <= totalChunks; partNumber++) {
        const start = (partNumber - 1) * CHUNK_SIZE;
        const end = Math.min(start + CHUNK_SIZE, file.size);
        const blob = file.slice(start, end);

        const signedUrl = await fetch(`/api/files/upload/sign?uploadId=${uploadId}&partNumber=${partNumber}&key=${key}`)
          .then((res) => res.json())
          .then((data: { signedUrl: string }) => data.signedUrl);

        // Step 3: Upload chunk to the pre-signed URL
        const promise = uploadPart(signedUrl, blob, partNumber)
          .then((data) => {
            uploadedBytes += blob.size;
            const percent = Math.floor((uploadedBytes / file.size) * 100);

            setUploadStatuses((prev) => ({
              ...prev,
              [fileId]: {
                ...prev[fileId],
                progress: percent,
              },
            }));

            uploadedParts.push({ ETag: data.ETag, PartNumber: partNumber });
          })
          .catch((error) => {
            console.error("Error uploading part:", error);

            setUploadStatuses((prev) => ({
              ...prev,
              [fileId]: {
                id: fileId,
                status: "error",
                progress: 0,
                error: error instanceof Error ? error.message : "Upload failed",
              },
            }));

            throw error;
          });

        uploadPromises.push(promise);
      }

      // Wait for all parts to finish uploading
      await Promise.all(uploadPromises);

      // Step 4: Complete the upload on the backend
      const completeResult = await fetch("/api/files/upload/complete", {
        method: "POST",
        body: JSON.stringify({ fileName: file.name, fileSize: file.size, uploadId, parts: uploadedParts, key, type: isImage ? "image" : "file", itemId }),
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
            size: file.size,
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
        size: file.size,
        key: completeResult.key,
      };
    },
    [url, isImage, uploadStatuses, isFileUploaded],
  );

  const uploadPart = (signedUrl: string, partBlob: Blob, partNumber: number) => {
    return fetch(signedUrl, {
      method: "PUT",
      body: partBlob,
    }).then((response) => {
      if (!response.ok) throw new Error(`Failed to upload part ${partNumber}`);
      return { ETag: response.headers.get("ETag"), PartNumber: partNumber };
    });
  };

  return { uploadFileParts, uploadStatuses, isFileUploaded, clearUploadStatus };
}
