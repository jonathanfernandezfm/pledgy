import { deleteFile } from "@/lib/s3";
import { getMaxStorageSize } from "@/lib/utils";
import { db } from "@/server/db";
import { type File, type User } from "@prisma/client";

export const removeFilesFromItem = async (files: File[]) => {
  const size = files.reduce((acc, item) => acc + BigInt(item.size), BigInt(0));
  const imageCount = files.reduce((acc, item) => acc + (item.type === "image" ? 1 : 0), 0);
  const fileCount = files.reduce((acc, item) => acc + (item.type === "file" ? 1 : 0), 0);

  const userId = files.at(0)?.userId;
  if (userId) await removeFromStorage(userId, size, fileCount, imageCount);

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

export const linkFilesToItem = async (user: User, itemId: string, fileKeys: string[]) => {
  const files = await db.file.findMany({
    where: {
      key: {
        in: fileKeys,
      },
    },
  });

  const size = files.reduce((acc, item) => acc + BigInt(item.size), BigInt(0));
  const imageCount = files.reduce((acc, item) => acc + (item.type === "image" ? 1 : 0), 0);
  const fileCount = files.reduce((acc, item) => acc + (item.type === "file" ? 1 : 0), 0);

  if (Number(size) !== 0) {
    await addToStorage(user, BigInt(size), fileCount, imageCount);
  }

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

export async function addToStorage(user: User, size: bigint, fileCount: number, imageCount: number) {
  const storageMaxSize = getMaxStorageSize(user.stripeSubscriptionName);
  const storage = await db.storage.findFirst({
    where: {
      userId: user.id,
    },
  });

  if (!user.unlimited) {
    if (storage && storage.size + BigInt(size) > storageMaxSize) {
      throw new Error("Storage limit exceeded");
    }
  }

  await db.storage.upsert({
    create: {
      user: {
        connect: {
          id: user.id,
        },
      },
      size: size,
      fileCount: fileCount,
      imageCount: imageCount,
    },
    where: {
      userId: user.id,
    },
    update: {
      size: (BigInt(Number(storage?.size)) ?? 0) + size,
      fileCount: (storage?.fileCount ?? 0) + fileCount,
      imageCount: (storage?.imageCount ?? 0) + imageCount,
    },
  });
}

async function removeFromStorage(userId: string, size: bigint, fileCount: number, imageCount: number) {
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
      size: storage?.size && Number(storage?.size) - Number(size) > 0 ? Number(storage?.size ?? 0) - Number(size) : 0,
      fileCount: storage?.fileCount && storage.fileCount - fileCount > 0 ? (storage?.fileCount ?? 0) - fileCount : 0,
      imageCount: storage?.imageCount && storage.imageCount - imageCount > 0 ? (storage?.imageCount ?? 0) - imageCount : 0,
    },
  });
}
