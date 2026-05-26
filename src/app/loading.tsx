export default function Loading() {
  return (
    <div className="min-h-screen bg-zinc-100/70">
      <header className="sticky top-0 z-50 border-b bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 sm:px-6 h-14">
          <h1 className="text-base font-semibold tracking-tight shrink-0">
            Operations Dashboard
          </h1>
          <div className="text-sm text-muted-foreground">กำลังโหลดข้อมูล…</div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-56 rounded-xl bg-white border animate-pulse" />
        ))}
      </main>
    </div>
  );
}
