import { env } from "@/env";
import { logger } from "@/server/logger";
import { s3 } from "@/server/s3";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";

export async function moveFile(oldKey: string, newKey: string) {
  try {
    // Copy the file to the new location
    await s3.copyObject({
      Bucket: env.S3_BUCKET,
      CopySource: `${env.S3_BUCKET}/${oldKey}`,
      Key: newKey,
    });

    // Delete the original file in temp/
    await s3.deleteObject({
      Bucket: env.S3_BUCKET,
      Key: oldKey,
    });

    logger.info(`File moved from ${oldKey} to ${newKey}`);
  } catch (error) {
    logger.error("Error moving file:", error);
  }
}

export async function deleteFile(key: string): Promise<void> {
  const command = new DeleteObjectCommand({
    Bucket: env.S3_BUCKET,
    Key: key,
  });

  try {
    await s3.send(command);
  } catch (error) {
    logger.error(`Error deleting file ${key} from S3:`, error);
    throw error;
  }
}
