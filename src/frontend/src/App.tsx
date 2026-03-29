import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import AdminPage from "./pages/AdminPage";
import HomePage from "./pages/HomePage";
import type { Lang } from "./translations";

export default function App() {
  const [lang, setLang] = useState<Lang>("hi");
  const isAdmin = window.location.pathname.startsWith("/admin");

  return (
    <>
      {isAdmin ? (
        <AdminPage lang={lang} setLang={setLang} />
      ) : (
        <HomePage lang={lang} setLang={setLang} />
      )}
      <Toaster richColors />
    </>
  );
}
