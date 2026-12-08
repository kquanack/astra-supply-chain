
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export interface ApiHealth {
  status: string;
  service: string;
  version: string;
}

export interface ShipmentLeg {
  id: number;
  leg_number: number;
  transport_mode: "Air" | "Marine";
  origin: string;
  destination: string;
  carrier_name: string | null;
  tracking_reference: string | null;
  status: string;
  departure_at: string | null;
  arrival_at: string | null;
}

export interface Shipment {
  id: number;
  shipment_number: string;
  description: string;
  origin: string;
  destination: string;
  status: string;
  estimated_delivery: string | null;
  cargo_weight_kg: number | null;
  cargo_value: number | null;
  currency: string;
  notes: string | null;
  customer_id: number;
  created_at: string;
  legs: ShipmentLeg[];
}

export async function getApiHealth(): Promise<ApiHealth> {
  const response = await fetch(`${API_BASE_URL}/api/health`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`ASTRA API returned HTTP ${response.status}`);
  }

  return response.json();
}

export async function getShipments(): Promise<Shipment[]> {
  const token = sessionStorage.getItem("astra_access_token");

  if (!token) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const response = await fetch(`${API_BASE_URL}/api/shipments`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  if (response.status === 401) {
    throw new Error("Authentication expired. Please sign in again.");
  }

  if (!response.ok) {
    throw new Error(`Unable to load shipments. HTTP ${response.status}`);
  }

  return response.json();
}
