"use client";

import { usePathname } from "next/navigation";
import { DesktopSidebar } from "./desktop-sidebar";
import { MobileSidebar } from "./mobile-sidebar";
import { ProfileNudge } from "./profile-nudge";

export function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const publicLanding = pathname === "/" || pathname.replace(/\/$/, "") === "/onboarding";
  const homeWithFooterCredit = pathname === "/";
  return <>{!publicLanding && <><DesktopSidebar /><MobileSidebar /><ProfileNudge /></>}{children}{!homeWithFooterCredit && <div className="agenciar-credit" style={{ textAlign: "center", fontSize: 12, padding: "10px 16px", opacity: 0.85 }}>Desenvolvido por <a href="https://www.agenciarmktdigital.com.br/" target="_blank" rel="noopener">AgenciAR Marketing Digital</a></div>}</>;
}
