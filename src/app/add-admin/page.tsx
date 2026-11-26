"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { KaishiLoader } from "@/components/KaishiLoader";

export default function AddAdminDashboardPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/systems?view=admins");
  }, [router]);

  return <KaishiLoader fullScreen />;
}

