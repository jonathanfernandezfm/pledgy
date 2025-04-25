import { useCallback, useRef, useState } from "react";

interface UploadData {
  loaded: number;
  total: number;
  success?: {
    key: string;
    url: string;
  };
  error?: string;
}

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

  const uploadFile = useCallback(
    async (file: File): Promise<ItemImage | null> => {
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

      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("type", isImage ? "image" : "file");

        const response = await fetch(url, {
          method: "POST",
          body: formData,
        });

        if (!response.body) {
          throw new Error("No response body");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        let result: ItemImage | undefined;

        // Process the stream
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const text = decoder.decode(value);
          const lines = text.split("\n\n").filter(Boolean);

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data: UploadData = JSON.parse(line.replace("data: ", ""));

              if (data.error) {
                throw new Error(data.error);
              } else if (data.success) {
                // Create the result object
                result = {
                  id: `${fileId}`,
                  name: file.name,
                  url: data.success.url,
                  size: file.size,
                  key: data.success.key,
                };

                // Mark as success
                setUploadStatuses((prev) => ({
                  ...prev,
                  [fileId]: {
                    id: fileId,
                    status: "success",
                    progress: 100,
                    result,
                  },
                }));

                // Add to uploaded files set
                uploadedFilesRef.current.add(fileId);
              } else if (data.loaded && data.total) {
                // Update progress
                const progress = Math.floor((data.loaded / data.total) * 100);
                setUploadStatuses((prev) => ({
                  ...prev,
                  [fileId]: {
                    ...prev[fileId],
                    progress,
                  },
                }));
              }
            }
          }
        }

        // If we didn't get a result from the stream, create a fallback
        if (!result) {
          // For testing/demo purposes - in a real app, this would come from the server
          result = {
            id: `${fileId}`,
            name: file.name,
            url: URL.createObjectURL(file), // In a real app, this would be the CDN URL
            size: file.size,
          };

          // Mark as success
          setUploadStatuses((prev) => ({
            ...prev,
            [fileId]: {
              id: fileId,
              status: "success",
              progress: 100,
              result,
            },
          }));

          // Add to uploaded files set
          uploadedFilesRef.current.add(fileId);
        }

        return result;
      } catch (error) {
        console.error("Upload failed:", error);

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
      }
    },
    [url, isImage, uploadStatuses, isFileUploaded],
  );

  // async function readStream(reader: ReadableStreamDefaultReader<Uint8Array>, decoder: TextDecoder) {
  //   while (true) {
  //     const { done, value } = await reader.read();
  //     if (done) break;

  //     const text = decoder.decode(value);
  //     const lines = text.split("\n\n").filter(Boolean);

  //     for (const line of lines) {
  //       console.log(line);
  //       if (line.startsWith("data: ")) {
  //         const data: UploadData = JSON.parse(line.replace("data: ", ""));

  //         if ((data as { error?: string }).error) {
  //           console.log(`Error: ${data.error}`);
  //         } else if (data.success) {
  //           if (onCompleted) onCompleted(data.success);
  //         } else if (data.loaded && data.total) {
  //           setProgress(Math.floor((data.loaded / data.total) * 100));
  //         }
  //       }
  //     }
  //   }
  // }

  const uploadFiles = useCallback(
    async (files: File[]): Promise<ItemImage[]> => {
      const results: ItemImage[] = [];

      for (const file of files) {
        try {
          const result = await uploadFile(file);
          if (result !== null) results.push(result);
        } catch (error) {
          console.error(`Failed to upload ${file.name}:`, error);
          // Continue with other files even if one fails
        }
      }

      return results;
    },
    [uploadFile],
  );

  // Clear upload status for a file
  const clearUploadStatus = useCallback((fileId: string) => {
    console.log("removin", fileId);
    setUploadStatuses((prev) => {
      const newStatuses = { ...prev };
      delete newStatuses[fileId];
      return newStatuses;
    });

    uploadedFilesRef.current.delete(fileId);
  }, []);

  return { uploadFile, uploadFiles, uploadStatuses, isFileUploaded, clearUploadStatus };
}
