import { env } from "@/env";
import * as Minio from "minio";

const createS3Client = () =>
  new Minio.Client({
    endPoint: env.S3_BUCKET_URL,
    accessKey: env.S3_ACCESS_KEY,
    secretKey: env.S3_SECRET_KEY,
  });

const globalForS3Minio = globalThis as unknown as {
  s3minio: ReturnType<typeof createS3Client> | undefined;
};

export const s3 = globalForS3Minio.s3minio ?? createS3Client();

if (env.NODE_ENV !== "production") globalForS3Minio.s3minio = s3;
