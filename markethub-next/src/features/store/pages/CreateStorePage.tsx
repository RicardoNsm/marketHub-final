"use client";

import HeaderMain from "@/components/layout/HeaderMain";
import { CreateStoreForm } from "../components/CreateStoreForm";

export default function CreateStorePage() {
  return (
    <>
      <HeaderMain />
      <main className="min-h-[calc(100vh-120px)] bg-[#fbfcff]">
        <CreateStoreForm />
      </main>
    </>
  );
}
