import "@/styles/globals.css";

export default async function PledgeLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <section className="p-4">{children}</section>;
}
