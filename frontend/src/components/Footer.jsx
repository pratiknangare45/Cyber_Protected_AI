import { ShieldCheck } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-muted sm:flex-row lg:px-10">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-cyan" />
          <span>CyberProtected AI</span>
        </div>
        <p>© {new Date().getFullYear()} CyberProtected AI. All rights reserved.</p>
      </div>
    </footer>
  );
}
