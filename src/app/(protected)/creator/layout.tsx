import "@/styles/globals.css";

export default async function CreatorLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <section className="px-16 py-4">{children}</section>;
}
