"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";

const links = [
  { href: "/health", label: "Health" },
  { href: "/widgets", label: "Widgets" },
  { href: "/langflow", label: "LangFlow" },
  { href: "/litellm", label: "LiteLLM" },
  { href: "/langfuse", label: "Langfuse" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <aside className="w-56 min-h-screen bg-slate-900 text-white flex flex-col shrink-0">
      <div className="px-5 py-4 border-b border-slate-700">
        <span className="text-sm font-semibold text-slate-400 uppercase tracking-widest">SERA</span>
        <h1 className="text-lg font-bold mt-0.5">Admin</h1>
      </div>
      <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              pathname.startsWith(href)
                ? "bg-slate-700 text-white"
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>
      {session?.user && (
        <div className="px-3 py-4 border-t border-slate-700 flex flex-col gap-2">
          <span className="px-3 text-xs text-slate-400 truncate">
            {session.user.email ?? session.user.name}
          </span>
          <button
            onClick={() => signOut()}
            className="px-3 py-2 rounded-lg text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white text-left"
          >
            Sign out
          </button>
        </div>
      )}
    </aside>
  );
}
