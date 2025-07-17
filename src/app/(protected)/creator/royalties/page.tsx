import { DataTable } from "@/components/table";

export default async function Items() {
  return (
    <div>
      {/* <Button asChild>
        <Link href={"/creator/loyalties/create"}>Create royalty</Link>
      </Button> */}
      <DataTable />
    </div>
  );
}
