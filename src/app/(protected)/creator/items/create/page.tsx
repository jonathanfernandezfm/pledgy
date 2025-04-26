import createDraft from "@/actions/create-draft";
import { redirect } from "next/navigation";

export default async function CreateItem() {
  const { data, success } = await createDraft();

  if (!success || !data) {
    return <></>; //<CreateItemForm />;
  }

  redirect(`/creator/items/${data.id}`);
}
