import { cookies } from "next/headers";

export const CITY_COOKIE = "turffing_city";

export const SUPPORTED_CITIES = [
  "Bengaluru",
  "Mumbai",
  "Delhi NCR",
  "Hyderabad",
  "Pune",
] as const;

export type SupportedCity = (typeof SUPPORTED_CITIES)[number];

export const CITY_CENTER_COORDS: Record<string, { lat: number; lng: number }> = {
  Bengaluru: { lat: 12.955, lng: 77.63 },
  Mumbai: { lat: 19.045, lng: 72.84 },
  "Delhi NCR": { lat: 28.545, lng: 77.18 },
  Hyderabad: { lat: 17.43, lng: 78.4 },
  Pune: { lat: 18.535, lng: 73.84 },
};

export async function getSelectedCity(): Promise<string> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(CITY_COOKIE)?.value;
  if (!raw || raw === "ALL") return "ALL";
  if ((SUPPORTED_CITIES as readonly string[]).includes(raw)) return raw;
  return "ALL";
}
