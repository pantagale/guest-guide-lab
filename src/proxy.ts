import { NextResponse, type NextRequest } from "next/server";
import { LANG_HEADER_NAME, resolveLang } from "@/lib/i18n";

export function proxy(request: NextRequest) {
  const lang = resolveLang(request.nextUrl.searchParams.get("lang"));
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(LANG_HEADER_NAME, lang);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|properties/).*)"],
};
