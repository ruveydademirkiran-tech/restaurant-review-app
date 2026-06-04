"use client";

import { FormEvent, useState } from "react";
import {
  DEFAULT_RESTAURANT_IMAGE,
  createRestaurant,
  uploadRestaurantImage
} from "@/lib/api";

export default function NewRestaurantPage() {
  const [form, setForm] = useState({
    name: "",
    description: "",
    city: "",
    address: "",
    phone: "",
    website: "",
    latitude: "",
    longitude: "",
    price_level: 3,
    cuisine_type: ""
  });
  const [image, setImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState(DEFAULT_RESTAURANT_IMAGE);
  const [error, setError] = useState("");

  function updateField(field: keyof typeof form, value: string | number) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleImageChange(file: File | null) {
    setImage(file);

    if (!file) {
      setPreviewUrl(DEFAULT_RESTAURANT_IMAGE);
      return;
    }

    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      const restaurant = await createRestaurant({
        ...form,
        latitude: form.latitude ? Number(form.latitude) : null,
        longitude: form.longitude ? Number(form.longitude) : null
      });
      if (image) {
        await uploadRestaurantImage(restaurant.id, image);
      }
      window.location.href = `/restaurants/${restaurant.id}`;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Restoran olusturulamadi");
    }
  }

  return (
    <div className="mx-auto max-w-2xl bg-white p-6">
      <h1 className="text-2xl font-semibold">Restoran Ekle</h1>
      <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
        <div className="grid gap-3">
          <img
            src={previewUrl}
            alt="Restoran fotografi onizleme"
            className="h-56 w-full rounded-md border border-line object-cover"
          />
          <label className="text-sm text-slate-700">
            Restoran fotografi
            <input
              className="mt-1 w-full rounded-md border border-line px-3 py-2"
              type="file"
              accept="image/*"
              onChange={(event) => handleImageChange(event.target.files?.[0] || null)}
            />
          </label>
        </div>
        <input className="rounded-md border border-line px-3 py-2" placeholder="Restoran adi" value={form.name} onChange={(event) => updateField("name", event.target.value)} />
        <textarea className="min-h-24 rounded-md border border-line px-3 py-2" placeholder="Aciklama" value={form.description} onChange={(event) => updateField("description", event.target.value)} />
        <div className="grid gap-4 sm:grid-cols-2">
          <input className="rounded-md border border-line px-3 py-2" placeholder="Sehir" value={form.city} onChange={(event) => updateField("city", event.target.value)} />
          <input className="rounded-md border border-line px-3 py-2" placeholder="Mutfak turu" value={form.cuisine_type} onChange={(event) => updateField("cuisine_type", event.target.value)} />
        </div>
        <input className="rounded-md border border-line px-3 py-2" placeholder="Adres" value={form.address} onChange={(event) => updateField("address", event.target.value)} />
        <div className="grid gap-4 sm:grid-cols-2">
          <input className="rounded-md border border-line px-3 py-2" placeholder="Telefon" value={form.phone} onChange={(event) => updateField("phone", event.target.value)} />
          <input className="rounded-md border border-line px-3 py-2" placeholder="Web sitesi" value={form.website} onChange={(event) => updateField("website", event.target.value)} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <input className="rounded-md border border-line px-3 py-2" placeholder="Latitude, ornek: 41.0082" value={form.latitude} onChange={(event) => updateField("latitude", event.target.value)} />
          <input className="rounded-md border border-line px-3 py-2" placeholder="Longitude, ornek: 28.9784" value={form.longitude} onChange={(event) => updateField("longitude", event.target.value)} />
        </div>
        <label className="text-sm text-slate-700">
          Fiyat seviyesi
          <select className="mt-1 w-full rounded-md border border-line px-3 py-2" value={form.price_level} onChange={(event) => updateField("price_level", Number(event.target.value))}>
            <option value={1}>1 - Ucuz</option>
            <option value={2}>2</option>
            <option value={3}>3 - Orta</option>
            <option value={4}>4</option>
            <option value={5}>5 - Pahali</option>
          </select>
        </label>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button className="rounded-md bg-brand px-4 py-2 font-medium text-white">Restorani Kaydet</button>
      </form>
    </div>
  );
}
