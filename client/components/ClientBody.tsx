import { useEffect } from "react";

export function ClientBody({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    document.body.className = "antialiased bg-black";
  }, []);

  return <>{children}</>;
}
