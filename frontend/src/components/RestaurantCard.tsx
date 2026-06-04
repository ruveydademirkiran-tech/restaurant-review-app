"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { addFavorite, getRestaurantImageUrl, removeFavorite } from "@/lib/api";
import type { Restaurant } from "@/types/api";

type RestaurantCardProps = {
  restaurant: Restaurant;
  initialFavorite?: boolean;
  onFavoriteChange?: (restaurantId: number, isFavorite: boolean) => void;
};

export function RestaurantCard({
  restaurant,
  initialFavorite = false,
  onFavoriteChange
}: RestaurantCardProps) {
  const [isFavorite, setIsFavorite] = useState(initialFavorite);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setIsFavorite(initialFavorite);
  }, [initialFavorite]);

  async function toggleFavorite() {
    setError("");
    setIsSaving(true);

    try {
      if (isFavorite) {
        await removeFavorite(restaurant.id);
        setIsFavorite(false);
        onFavoriteChange?.(restaurant.id, false);
      } else {
        await addFavorite(restaurant.id);
        setIsFavorite(true);
        onFavoriteChange?.(restaurant.id, true);
      }
    } catch (err) {
      console.error("Favori islemi hatasi:", err);
      setError(err instanceof Error ? err.message : "Favori islemi basarisiz");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <article className="border-b border-line bg-white px-4 py-4 hover:bg-slate-50">
      <div className="grid gap-4 sm:grid-cols-[144px_1fr_auto] sm:items-start">
        <Link href={`/restaurants/${restaurant.id}`}>
          <img
            src={getRestaurantImageUrl(restaurant.image_url)}
            alt={restaurant.name}
            className="h-32 w-full rounded-md border border-line object-cover sm:h-24"
          />
        </Link>
        <div>
          <Link href={`/restaurants/${restaurant.id}`}>
            <h2 className="text-lg font-semibold text-ink">{restaurant.name}</h2>
          </Link>
          <p className="text-sm text-slate-600">
            {restaurant.city} / {restaurant.cuisine_type || "Mutfak turu yok"} / Fiyat{" "}
            {restaurant.price_level}/5
          </p>
          <p className="mt-2 text-sm text-slate-700">{restaurant.description}</p>
          {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
        </div>
        <div className="flex min-w-32 flex-row items-center justify-between gap-3 sm:flex-col sm:items-end">
          <div className="text-left sm:text-right">
            <p className="font-semibold text-ink">{restaurant.average_rating.toFixed(1)} / 5</p>
            <p className="text-sm text-slate-600">{restaurant.review_count} yorum</p>
          </div>
          <button
            className={`rounded-md border px-3 py-2 text-sm ${
              isFavorite
                ? "border-red-300 bg-red-50 text-red-700"
                : "border-line bg-white text-slate-700"
            }`}
            disabled={isSaving}
            onClick={toggleFavorite}
            type="button"
          >
            {isFavorite ? "\u2665 Favori" : "\u2661 Favori"}
          </button>
        </div>
      </div>
    </article>
  );
}
