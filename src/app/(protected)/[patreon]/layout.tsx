import "@/styles/globals.css";

export default async function PledgeLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <section className="sm:p-4">{children}</section>;
}
