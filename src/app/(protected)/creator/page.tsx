import { auth } from "@/server/auth";

export default async function PledgeId() {
  const session = await auth();

  return <div>Creator</div>;
}
