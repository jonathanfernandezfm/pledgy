import { deleteFile } from "@/lib/s3";
import { db } from "@/server/db";
import { type File } from "@prisma/client";

export const removeFilesFromItem = async (files: File[]) => {
  for (const file of files) {
    try {
      await deleteFile(file.key);

      await db.file.delete({
        where: {
          id: file.id,
        },
      });

      console.log(`Removed file: ${file.key}`);
    } catch (error) {
      console.error(`Failed to remove file ${file.key}:`, error);
    }
  }
};

export const linkFilesToItem = async (itemId: string, fileKeys: string[]) => {
  console.log(fileKeys, itemId);
  for (const key of fileKeys) {
    try {
      await db.file.updateMany({
        where: {
          key: key,
        },
        data: {
          itemId: itemId,
        },
      });
    } catch (error) {
      console.error(`Failed to link file ${key}:`, error);
    }
  }
};

export async function reorderItemImages(itemId: string, imageKeysInOrder: string[]) {
  const operations = imageKeysInOrder.map((imageKey, index) => {
    return db.file.updateMany({
      where: {
        itemId: itemId,
        key: imageKey,
      },
      data: {
        order: index,
      },
    });
  });

  await db.$transaction(operations);
}
