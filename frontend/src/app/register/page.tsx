"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { registerUser } from "@/lib/api";

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    setError("");
    try {
      await registerUser({ username, email, password });
      setMessage("Hesap olusturuldu. Simdi giris yapabilirsin.");
      setUsername("");
      setEmail("");
      setPassword("");
    } catch (err) {
      console.error("Register form submit hatasi:", err);
      setError(err instanceof Error ? err.message : "Kayit basarisiz");
    }
  }

  return (
    <div className="mx-auto max-w-md bg-white p-6">
      <h1 className="text-2xl font-semibold">Kayit Ol</h1>
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <input className="w-full rounded-md border border-line px-3 py-2" placeholder="Kullanici adi" value={username} onChange={(event) => setUsername(event.target.value)} />
        <input className="w-full rounded-md border border-line px-3 py-2" placeholder="E-posta" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        <input className="w-full rounded-md border border-line px-3 py-2" placeholder="Sifre" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
        {message && <p className="text-sm text-brand">{message}</p>}
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button className="w-full rounded-md bg-brand px-4 py-2 font-medium text-white">Hesap Olustur</button>
      </form>
      <p className="mt-4 text-sm text-slate-600">
        Zaten kayitli misin? <Link className="text-brand" href="/login">Giris yap</Link>
      </p>
    </div>
  );
}
