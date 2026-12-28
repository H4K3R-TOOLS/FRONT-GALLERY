import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const SECRET =
    process.env.NEXTAUTH_SECRET ||
    process.env.AUTH_SECRET ||
    "gallery_eye_super_secret_key_2026_fallback";

export async function middleware(req: NextRequest) {
    const token = await getToken({ req, secret: SECRET });
    if (token) {
        return NextResponse.next();
    }

    if (req.nextUrl.pathname === "/") {
        return NextResponse.rewrite(new URL("/login", req.url));
    }

    return NextResponse.redirect(new URL("/login", req.url));
}

export const config = {
    matcher: [
        "/((?!api|_next/static|_next/image|favicon.ico|sw\\.js|robots\\.txt|sitemap\\.xml|manifest\\.webmanifest|admin-manifest\\.webmanifest|opengraph-image|twitter-image|login|plans|terms|privacy|.*\\.png$|.*\\.jpg$|.*\\.jpeg$|.*\\.webp$|.*\\.svg$|.*\\.ico$|.*\\.mp4$|.*\\.json$|.*\\.txt$|.*\\.xml$|.*\\.webmanifest$).*)"
    ]
};
