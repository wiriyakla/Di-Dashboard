"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 px-6">
      <div className="max-w-lg w-full bg-white border rounded-xl p-8 space-y-4">
        <h2 className="text-xl font-semibold">โหลดข้อมูลไม่สำเร็จ</h2>
        <p className="text-sm text-muted-foreground">
          ไม่สามารถเชื่อมต่อกับฐานข้อมูล Supabase ได้ — ตรวจสอบการเชื่อมต่ออินเทอร์เน็ตหรือ env vars
        </p>
        <pre className="text-xs bg-zinc-100 p-3 rounded overflow-auto max-h-32">
          {error.message}
        </pre>
        <button
          onClick={reset}
          className="px-4 py-2 bg-zinc-900 text-white rounded-md text-sm hover:bg-zinc-800"
        >
          ลองอีกครั้ง
        </button>
      </div>
    </div>
  );
}
