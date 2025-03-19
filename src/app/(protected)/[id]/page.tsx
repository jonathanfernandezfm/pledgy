import { auth } from "@/server/auth";

export default async function Pledge() {
  const session = await auth();

  return <div>Campaign</div>;
}
