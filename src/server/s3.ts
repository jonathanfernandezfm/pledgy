import { env } from "@/env";
import { S3Client } from "@aws-sdk/client-s3";

const createS3Client = () =>
  new S3Client({
    region: "nbg1",
    credentials: {
      accessKeyId: env.S3_ACCESS_KEY,
      secretAccessKey: env.S3_SECRET_KEY,
    },
    endpoint: `https://${env.S3_BUCKET_URL}`,
  });

const globalForS3 = globalThis as unknown as {
  s3: ReturnType<typeof createS3Client> | undefined;
};

export const s3 = globalForS3.s3 ?? createS3Client();

if (env.NODE_ENV !== "production") globalForS3.s3 = s3;
