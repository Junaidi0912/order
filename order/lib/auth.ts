import Cookies from "js-cookie";

const COOKIE_PENJUAL = "penjual_session";

export function loginPenjual(username: string, password: string): boolean {
  const validUsername = process.env.NEXT_PUBLIC_PENJUAL_USERNAME;
  const validPassword = process.env.NEXT_PUBLIC_PENJUAL_PASSWORD;

  if (username === validUsername && password === validPassword) {
    Cookies.set(COOKIE_PENJUAL, "true", { expires: 1 }); // 1 hari
    return true;
  }
  return false;
}

export function isPenjualLoggedIn(): boolean {
  return Cookies.get(COOKIE_PENJUAL) === "true";
}

export function logoutPenjual(): void {
  Cookies.remove(COOKIE_PENJUAL);
}