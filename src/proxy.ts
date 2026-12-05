import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

let maintenanceCache: {
  enabled: boolean;
  expiresAt: number;
} | null = null;

async function isMaintenanceEnabled() {
  if (maintenanceCache && Date.now() < maintenanceCache.expiresAt) {
    return maintenanceCache.enabled;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) return false;

  try {
    const db = createSupabaseClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data, error } = await db
      .from("platform_settings")
      .select("value")
      .eq("key", "features")
      .maybeSingle();

    if (error) throw error;

    const features = data?.value as
      | { maintenanceMode?: boolean }
      | null;

    const enabled = features?.maintenanceMode === true;

    maintenanceCache = {
      enabled,
      expiresAt: Date.now() + 15_000,
    };

    return enabled;
  } catch {
    maintenanceCache = {
      enabled: false,
      expiresAt: Date.now() + 5_000,
    };

    return false;
  }
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const path = request.nextUrl.pathname;

  const isAdminArea = path === "/admin" || path.startsWith("/admin/");
  const isPublicAdminPage = path === "/admin/login";

  // Only admin pages need Supabase session verification.
  if (isAdminArea) {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) =>
              request.cookies.set(name, value)
            );

            response = NextResponse.next({ request });

            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options)
            );
          },
        },
      }
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const approvedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const isApprovedAdmin =
      !!user &&
      !!approvedEmail &&
      user.email?.trim().toLowerCase() === approvedEmail;

    if (!isPublicAdminPage && !isApprovedAdmin) {
      const destination = request.nextUrl.clone();
      destination.pathname = "/admin/login";
      destination.search = "";

      const redirect = NextResponse.redirect(destination);
      response.cookies.getAll().forEach((cookie) =>
        redirect.cookies.set(cookie)
      );
      return redirect;
    }

    if (isPublicAdminPage && isApprovedAdmin) {
      const destination = request.nextUrl.clone();
      destination.pathname = "/admin";
      destination.search = "";

      const redirect = NextResponse.redirect(destination);
      response.cookies.getAll().forEach((cookie) =>
        redirect.cookies.set(cookie)
      );
      return redirect;
    }

    return response;
  }

  const isApiPath = path.startsWith("/api/");
  const isAuthPath = path.startsWith("/auth/");
  const isMaintenancePage = path === "/maintenance";

  if (!isApiPath && !isAuthPath && !isMaintenancePage) {
    if (await isMaintenanceEnabled()) {
      const destination = request.nextUrl.clone();
      destination.pathname = "/maintenance";
      destination.search = "";

      const redirect = NextResponse.redirect(destination);
      response.cookies.getAll().forEach((cookie) =>
        redirect.cookies.set(cookie)
      );
      return redirect;
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
