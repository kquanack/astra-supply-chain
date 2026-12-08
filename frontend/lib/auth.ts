
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export interface AuthUser {
  id: number;
  full_name: string;
  email: string;
  customer_id: number;
  company_name: string;
  country?: string;
}

interface AuthResponse {
  message: string;
  access_token: string;
  token_type: string;
  user: AuthUser;
}

export async function registerUser(data: {
  company_name: string;
  full_name: string;
  email: string;
  password: string;
  country: string;
}) {
  const response = await fetch(`${API_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.detail || "Registration failed");
  }

  return result as AuthResponse;
}

export async function loginUser(data: {
  email: string;
  password: string;
}) {
  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.detail || "Login failed");
  }

  return result as AuthResponse;
}

export function saveAuthSession(result: AuthResponse) {
  sessionStorage.setItem("astra_access_token", result.access_token);
  sessionStorage.setItem("astra_user", JSON.stringify(result.user));
}