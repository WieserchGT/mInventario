import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "./env";
import { getUserOrNull } from "./session";

export async function refreshSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  try {
    const { url, anonKey } = getSupabaseEnv();
    const supabase = createServerClient(url, anonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    });

    const user = await getUserOrNull(supabase);

    const rutaLogin = request.nextUrl.pathname === "/login";
    if (!user && !rutaLogin) {
      return redirigirConCookies(urlDeLogin(request), response);
    }

    if (user && rutaLogin) {
      const urlInicio = request.nextUrl.clone();
      urlInicio.pathname = "/";
      urlInicio.search = "";
      return redirigirConCookies(urlInicio, response);
    }

    return response;
  } catch (error) {
    console.error("Error inesperado al verificar la sesión de Supabase.", error);
    if (request.nextUrl.pathname === "/login") {
      return response;
    }
    return redirigirConCookies(urlDeLogin(request), response);
  }
}

function urlDeLogin(request: NextRequest) {
  const urlLogin = request.nextUrl.clone();
  urlLogin.pathname = "/login";
  urlLogin.search = "";
  return urlLogin;
}

function redirigirConCookies(url: URL, response: NextResponse) {
  const redirectResponse = NextResponse.redirect(url);
  response.cookies.getAll().forEach((cookie) => {
    redirectResponse.cookies.set(cookie);
  });
  return redirectResponse;
}
