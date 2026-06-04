"use client";

import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import type { Restaurant } from "@/types/api";

type RestaurantMapProps = {
  restaurants: Restaurant[];
  height?: string;
};

const defaultCenter: [number, number] = [41.0082, 28.9784];

const markerIcon = L.divIcon({
  className: "",
  html: '<div class="restaurant-map-marker">&#8226;</div>',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
  popupAnchor: [0, -14]
});

function hasLocation(restaurant: Restaurant) {
  return restaurant.latitude !== null && restaurant.longitude !== null;
}

export function RestaurantMap({ restaurants, height = "320px" }: RestaurantMapProps) {
  const restaurantsWithLocation = restaurants.filter(hasLocation);
  const firstRestaurant = restaurantsWithLocation[0];
  const center: [number, number] = firstRestaurant
    ? [firstRestaurant.latitude as number, firstRestaurant.longitude as number]
    : defaultCenter;

  return (
    <div className="overflow-hidden rounded-md border border-line" style={{ height }}>
      <MapContainer center={center} zoom={restaurantsWithLocation.length > 1 ? 11 : 14}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {restaurantsWithLocation.map((restaurant) => (
          <Marker
            key={restaurant.id}
            icon={markerIcon}
            position={[restaurant.latitude as number, restaurant.longitude as number]}
          >
            <Popup>
              <div className="space-y-1">
                <p className="font-semibold">{restaurant.name}</p>
                <p>{restaurant.average_rating.toFixed(1)} / 5 puan</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
