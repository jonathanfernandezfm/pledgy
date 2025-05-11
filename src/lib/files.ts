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
  const files = await db.file.findMany({
    where: {
      key: {
        in: fileKeys,
      },
    },
  });

  const size = files.reduce((acc, item) => acc + item.size, 0);
  const imageCount = files.reduce((acc, item) => acc + (item.type === "image" ? 1 : 0), 0);
  const fileCount = files.reduce((acc, item) => acc + (item.type === "file" ? 1 : 0), 0);

  const userId = files.at(0)?.userId;
  if (userId) await addToStorage(userId, size, fileCount, imageCount);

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

async function addToStorage(userId: string, size: number, fileCount: number, imageCount: number) {
  const storage = await db.storage.findFirst({
    where: {
      userId: userId,
    },
  });

  await db.storage.upsert({
    create: {
      user: {
        connect: {
          id: userId,
        },
      },
      size: size,
      fileCount: fileCount,
      imageCount: imageCount,
    },
    where: {
      userId: userId,
    },
    update: {
      size: (storage?.size ?? 0) + size,
      fileCount: (storage?.fileCount ?? 0) + fileCount,
      imageCount: (storage?.imageCount ?? 0) + imageCount,
    },
  });
}
