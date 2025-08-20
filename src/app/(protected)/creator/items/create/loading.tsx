import createDraft from "@/actions/create-draft";
import { Logo } from "@/components/logo";
import { Loader2 } from "lucide-react";

export default async function LoadingCreateItem() {
  return (
    <div className="mt-10 flex h-full flex-col items-center justify-center py-12 text-center">
      <Logo width={340} height={200} className="h-14" />
      <Loader2 className="mx-auto mt-10 h-12 w-12 animate-spin text-muted-foreground" />
      <h3 className="mt-4 text-lg font-medium">Creating item...</h3>
      <p className="mt-2 text-sm text-muted-foreground">Please wait while we create your item.</p>
    </div>
  );
}
