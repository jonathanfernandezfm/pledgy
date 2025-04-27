import { auth } from "@/server/auth";
import { redirect } from "next/navigation";

export const validateSession = async () => {
  const session = await auth();

  if (!session?.accessToken) {
    redirect("/");
  }

  return session;
};
