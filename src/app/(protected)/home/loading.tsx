import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function ItemsLoading() {
  return (
    <div className="p-6">
      <div>
        <div className="space-y-6">
          <div className="flex flex-col gap-4">
            {/* Search and filter controls skeleton */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row">
              <Skeleton className="h-10 w-full sm:max-w-xs" />
              <div className="flex gap-2">
                <Skeleton className="h-9 w-24" />
                <Skeleton className="h-9 w-24" />
              </div>
            </div>

            {/* Sort and view controls skeleton */}
            <Skeleton className="h-9 w-24" />

            {/* Tabs skeleton */}
            <Skeleton className="h-10 w-full sm:w-96" />
          </div>

          {/* Grid of item cards skeleton */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, index) => (
              <Card key={index} className="overflow-hidden">
                {/* Image skeleton */}
                <Skeleton className="aspect-video w-full" />

                <CardContent className="p-4">
                  {/* Badge and metadata skeleton */}
                  <div className="mb-2 flex items-center justify-between">
                    <Skeleton className="h-5 w-20" />
                    <div className="flex items-center gap-1">
                      <Skeleton className="h-4 w-12" />
                      <Skeleton className="h-4 w-12" />
                    </div>
                  </div>

                  {/* Title skeleton */}
                  <Skeleton className="mb-2 h-6 w-3/4" />

                  {/* Description skeleton */}
                  <Skeleton className="mb-1 h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                </CardContent>

                <CardFooter className="flex justify-between p-4 pt-0">
                  {/* Action buttons skeleton */}
                  <div className="flex gap-2">
                    <Skeleton className="h-9 w-20" />
                    <Skeleton className="h-9 w-20" />
                    <Skeleton className="h-9 w-28" />
                  </div>
                  <Skeleton className="h-8 w-8 rounded-md" />
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
