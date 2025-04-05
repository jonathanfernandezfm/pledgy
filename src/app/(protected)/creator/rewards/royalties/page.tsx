import { DataTable } from "@/components/table";

export default async function Items() {
  return (
    <div>
      {/* <Button asChild>
        <Link href={"/creator/rewards/royalties/create"}>Create royalty</Link>
      </Button> */}
      <DataTable />
    </div>
  );
}
