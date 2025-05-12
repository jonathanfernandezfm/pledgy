import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

export default function ItemDetailsLoading() {
  return (
    <div className="">
      <div className="mt-2 space-y-8">
        {/* Header skeleton */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Skeleton className="h-8 w-64" />
              <Skeleton className="h-6 w-24" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-9 w-36" />
              <Skeleton className="h-9 w-36" />
              <Skeleton className="h-9 w-9" />
            </div>
          </div>
        </div>

        {/* Main content skeleton */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[40%_1fr]">
          {/* Left column - Images */}
          <div>
            <Card>
              <CardContent className="relative p-0">
                {/* Main image skeleton */}
                <Skeleton className="aspect-[16/9] w-full rounded-t-lg" />

                {/* Thumbnails skeleton */}
                <div className="p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <Skeleton className="h-5 w-20" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Skeleton key={index} className="h-16 w-16 flex-shrink-0 rounded-md" />
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right column - Details and Files */}
          <div className="space-y-6">
            {/* Description card skeleton */}
            <Card>
              <CardContent className="p-4">
                <Skeleton className="mb-4 h-5 w-24" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              </CardContent>
            </Card>

            {/* Details card skeleton */}
            <Card>
              <CardContent className="p-4">
                <Skeleton className="mb-4 h-5 w-24" />
                <div className="space-y-4">
                  {/* Dates */}
                  <div className="grid grid-cols-[1fr_auto] gap-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-32" />

                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-32" />

                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-32" />
                  </div>

                  <Separator />

                  {/* Month/Year */}
                  <div className="grid grid-cols-[1fr_auto] gap-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-16" />

                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-16" />
                  </div>

                  <Separator />

                  {/* Tiers */}
                  <div>
                    <Skeleton className="mb-2 h-4 w-32" />
                    <div className="flex flex-wrap gap-2">
                      <Skeleton className="h-6 w-16" />
                      <Skeleton className="h-6 w-20" />
                      <Skeleton className="h-6 w-24" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Files card skeleton */}
            <Card>
              <CardContent className="p-4">
                <Skeleton className="mb-4 h-5 w-24" />
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="flex items-center justify-between rounded-lg border p-3">
                      <div className="flex items-center gap-3">
                        <Skeleton className="h-5 w-5" />
                        <div>
                          <Skeleton className="h-4 w-40" />
                          <Skeleton className="mt-1 h-3 w-16" />
                        </div>
                      </div>
                      <Skeleton className="h-8 w-8 rounded-full" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
