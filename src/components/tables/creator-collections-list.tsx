"use client";

import { deleteCollection } from "@/actions/delete-collection";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { type Collection } from "@prisma/client";
import { format } from "date-fns";
import { Edit, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

type CollectionWithCount = Collection & {
  _count: {
    items: number;
  };
};

interface CreatorCollectionsListProps {
  collections: CollectionWithCount[];
}

export function CreatorCollectionsList({ collections }: CreatorCollectionsListProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleDelete = (id: string) => {
    startTransition(async () => {
      const result = await deleteCollection(id);

      if (!result.success) {
        toast({
          title: "Unable to delete collection",
          description: result.error ?? "Please try again.",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Collection deleted",
        description: "The collection has been removed.",
      });
      router.refresh();
    });
  };

  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-6">Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="pr-6 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {collections.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">
                  You haven&apos;t created any collections yet.
                </TableCell>
              </TableRow>
            ) : (
              collections.map((collection) => (
                <TableRow key={collection.id}>
                  <TableCell className="pl-6 font-medium">{collection.name}</TableCell>
                  <TableCell className="max-w-[320px] truncate text-sm text-muted-foreground">{collection.description}</TableCell>
                  <TableCell>{collection._count.items}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{format(collection.createdAt, "MMM d, yyyy")}</TableCell>
                  <TableCell className="flex justify-end gap-2">
                    <Button asChild size="icon" variant="ghost">
                      <Link href={`/creator/collections/${collection.id}`}>
                        <Edit className="h-4 w-4" />
                        <span className="sr-only">Edit</span>
                      </Link>
                    </Button>
                    <Button size="icon" variant="ghost" disabled={isPending} onClick={() => handleDelete(collection.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                      <span className="sr-only">Delete</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
