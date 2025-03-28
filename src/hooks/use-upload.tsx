import { useState } from "react";

interface UploadData {
  loaded: number;
  total: number;
  success?: string;
  error?: string;
}

export function useUpload(url: string, onCompleted: (key: string) => void, { isImage }: { isImage: boolean }) {
  const [message, setMessage] = useState<string>();
  const [uploading, setUploading] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);

  const upload = async (file: File) => {
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", isImage ? "image" : "file");

    setUploading(true);
    const response = await fetch(url, {
      method: "POST",
      body: formData,
    });

    if (!response.body) {
      setMessage("No response body.");
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    await readStream(reader, decoder);
    setUploading(false);
  };

  async function readStream(reader: ReadableStreamDefaultReader<Uint8Array>, decoder: TextDecoder) {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const text = decoder.decode(value);
      const lines = text.split("\n\n").filter(Boolean);

      for (const line of lines) {
        console.log(line);
        if (line.startsWith("data: ")) {
          const data: UploadData = JSON.parse(line.replace("data: ", ""));

          if ((data as { error?: string }).error) {
            console.log(`Error: ${data.error}`);
          } else if (data.success) {
            if (onCompleted) onCompleted(data.success);
          } else if (data.loaded && data.total) {
            setProgress(Math.floor((data.loaded / data.total) * 100));
          }
        }
      }
    }
  }

  return { upload, message, uploading, progress };
}
