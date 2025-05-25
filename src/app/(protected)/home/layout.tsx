export default async function HomeLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <section className="sm:p-4">
      <h1 className="mb-2 text-2xl font-bold">Home</h1>
      <p className="text-muted-foreground">Latest posts</p>
      {children}
    </section>
  );
}
