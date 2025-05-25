export default async function HomeLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <section className="sm:p-4">{children}</section>;
}
