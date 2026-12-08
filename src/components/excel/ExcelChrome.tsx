import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";

export function ExcelHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link to="/"><Logo /></Link>
        <nav className="flex items-center gap-6 text-sm text-muted-foreground">
          <Link to="/excel" className="hidden hover:text-foreground sm:inline">Excel Guides</Link>
          <Link to="/excel/shortcuts" className="hidden hover:text-foreground sm:inline">Shortcuts</Link>
          <Button asChild size="sm"><Link to="/dashboard">Start practicing</Link></Button>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooterColumns() {
  const col = (title: string, items: ReactNode) => <div><p className="mb-3 text-xs font-semibold uppercase tracking-wider opacity-80">{title}</p><ul className="space-y-2">{items}</ul></div>;
  return (
    <div className="mx-auto grid max-w-6xl gap-8 border-t border-primary-foreground/25 px-6 py-8 text-sm sm:grid-cols-3">
      {col("Practice", <><li><Link to="/learn" className="hover:underline">All modules</Link></li><li><Link to="/try-lessons" className="hover:underline">First lessons</Link></li><li><Link to="/review" className="hover:underline">Review</Link></li><li><Link to="/dashboard" className="hover:underline">Dashboard</Link></li></>)}
      {col("Excel Guides", <><li><Link to="/excel" className="hover:underline">All guides</Link></li><li><Link to="/excel" hash="functions" className="hover:underline">Functions</Link></li><li><Link to="/excel" hash="errors" className="hover:underline">Errors</Link></li><li><Link to="/excel" hash="how-to" className="hover:underline">How-to guides</Link></li><li><Link to="/excel" hash="compare" className="hover:underline">Comparisons</Link></li><li><Link to="/excel/shortcuts" className="hover:underline">Shortcuts cheat sheet</Link></li></>)}
      {col("Site", <><li><Link to="/terms" className="hover:underline">Terms</Link></li><li><Link to="/privacy" className="hover:underline">Privacy Policy</Link></li><li><Link to="/sitemap" className="hover:underline">HTML sitemap</Link></li><li><a href="/sitemap.xml" className="hover:underline">XML sitemap</a></li></>)}
    </div>
  );
}

export function ExcelFooter() {
  return (
    <footer className="gw-footer mt-20">
      <SiteFooterColumns />
      <div className="mx-auto max-w-6xl border-t border-primary-foreground/25 px-6 py-4 text-xs">© {new Date().getFullYear()} Gridwise</div>
    </footer>
  );
}

export function ExcelLayout({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return <div className="min-h-screen bg-background text-foreground"><ExcelHeader /><main className={wide ? "mx-auto max-w-6xl px-6 py-10" : "mx-auto max-w-3xl px-6 py-12"}>{children}</main><ExcelFooter /></div>;
}
