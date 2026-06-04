"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { TOKEN_KEY } from "@/lib/api";

export function NavBar() {
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    setHasToken(Boolean(localStorage.getItem(TOKEN_KEY)));
  }, []);

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setHasToken(false);
    window.location.href = "/";
  }

  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-semibold text-ink">
          Restoran Yorumlari
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          <Link className="text-slate-700 hover:text-brand" href="/">
            Restoranlar
          </Link>
          <Link className="text-slate-700 hover:text-brand" href="/restaurants/new">
            Restoran Ekle
          </Link>
          <Link className="text-slate-700 hover:text-brand" href="/favorites">
            Favorilerim
          </Link>
          <Link className="text-slate-700 hover:text-brand" href="/admin">
            Admin
          </Link>
          {hasToken ? (
            <button className="rounded-md border border-line px-3 py-2" onClick={logout}>
              Cikis
            </button>
          ) : (
            <>
              <Link className="text-slate-700 hover:text-brand" href="/login">
                Giris
              </Link>
              <Link className="rounded-md bg-brand px-3 py-2 text-white" href="/register">
                Kayit Ol
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
