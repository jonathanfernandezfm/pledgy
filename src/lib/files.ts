import { deleteFile } from "@/lib/s3";
import { db } from "@/server/db";
import { type File, type Item } from "@prisma/client";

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

export const reorderFiles = async (item: Item & { files: File[] }, imageKeys: string[], fileKeys: string[]) => {
  const allFileKeys = [...imageKeys, ...fileKeys];
  const reorderedFiles = [];

  // ORDER ARRAY
  for (const key of allFileKeys) {
    const file = item.files.find((file) => file.key === key);

    if (!file) {
      console.error(`File not found for key: ${key}`);
      continue;
    }

    reorderedFiles.push(file);
  }

  // ORDER FILES
  for (const file of reorderedFiles) {
    try {
      await db.file.update({
        where: {
          key: file.key,
        },
        data: {
          item: {
            connect: {
              id: item.id,
            },
          },
        },
      });
      console.log(`Reordered file: ${file.key}`);
    } catch (error) {
      console.error(`Failed to reorder file ${file.key}:`, error);
    }
  }
};
