"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { login, TOKEN_KEY } from "@/lib/api";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      const data = await login(username, password);
      localStorage.setItem(TOKEN_KEY, data.access_token);
      window.location.href = "/";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Giris basarisiz");
    }
  }

  return (
    <div className="mx-auto max-w-md bg-white p-6">
      <h1 className="text-2xl font-semibold">Giris</h1>
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <input className="w-full rounded-md border border-line px-3 py-2" placeholder="Kullanici adi" value={username} onChange={(event) => setUsername(event.target.value)} />
        <input className="w-full rounded-md border border-line px-3 py-2" placeholder="Sifre" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button className="w-full rounded-md bg-brand px-4 py-2 font-medium text-white">Giris Yap</button>
      </form>
      <p className="mt-4 text-sm text-slate-600">
        Hesabin yok mu? <Link className="text-brand" href="/register">Kayit ol</Link>
      </p>
    </div>
  );
}
