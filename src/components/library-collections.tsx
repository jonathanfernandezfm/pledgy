"use client";

import { type LibraryCollectionSummary } from "@/types/library";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { cn, getImagesLink } from "@/lib/utils";
import { ImageIcon, Loader2 } from "lucide-react";
import Image from "next/image";

interface LibraryCollectionsProps {
  collections: LibraryCollectionSummary[];
  isLoading: boolean;
  error: string | null;
  onSelectCollection: (collectionId: string) => void;
  activeCollectionId?: string | null;
}

export function LibraryCollections({ collections, isLoading, error, onSelectCollection, activeCollectionId }: LibraryCollectionsProps) {
  if (isLoading) {
    return (
      <div className="flex h-48 flex-col items-center justify-center gap-2 rounded-lg border border-dashed">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        <span className="text-sm text-muted-foreground">Loading collections...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
        {error}
      </div>
    );
  }

  if (!collections.length) {
    return (
      <div className="rounded-lg border border-dashed px-6 py-16 text-center text-sm text-muted-foreground">
        No collections are available yet. Check back soon!
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
      {collections.map((collection) => {
        const isActive = activeCollectionId === collection.id;
        const imageSrc = collection.image ? getImagesLink(collection.image) : null;

        return (
          <Card key={collection.id} className={cn("flex h-full flex-col overflow-hidden", isActive && "border-primary/40 shadow-sm")}>
            <div className="relative aspect-video w-full bg-muted">
              {imageSrc ? (
                <Image src={imageSrc} alt={`${collection.name} cover`} fill className="object-cover" sizes="(min-width: 768px) 33vw, 100vw" />
              ) : (
                <div className="flex h-full items-center justify-center gap-2 text-muted-foreground">
                  <ImageIcon className="h-5 w-5" />
                  <span className="text-xs">No cover</span>
                </div>
              )}
            </div>
            <CardContent className="flex flex-1 flex-col gap-3 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold leading-tight">{collection.name}</h3>
                  {collection.description ? <p className="mt-1 text-sm text-muted-foreground">{collection.description}</p> : null}
                </div>
                <Badge variant="secondary">{collection.itemCount} {collection.itemCount === 1 ? "item" : "items"}</Badge>
              </div>
            </CardContent>
            <CardFooter className="justify-end border-t bg-muted/30 p-4">
              <Button variant={isActive ? "outline" : "default"} size="sm" onClick={() => onSelectCollection(collection.id)}>
                {isActive ? "Viewing items" : "View items"}
              </Button>
            </CardFooter>
          </Card>
        );
      })}
    </div>
  );
}
