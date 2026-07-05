import { betterFetch } from "@better-fetch/fetch";
import { NextResponse, type NextRequest } from "next/server";
import type { Session } from "better-auth/types";

export default async function middleware(request: NextRequest) {
	const { data: sessionData } = await betterFetch<any>(
		"/api/auth/get-session",
		{
			baseURL: request.nextUrl.origin,
			headers: {
				cookie: request.headers.get("cookie") || "", // Pass the cookie for session verification
			},
		},
	);

	if (!sessionData) {
		return NextResponse.redirect(new URL("/login", request.url));
	}
    
    // Type casting user as we added role manually to schema but not types yet
    const user = sessionData.user;

	if (request.nextUrl.pathname.startsWith("/admin") && user?.role !== "admin") {
		return NextResponse.redirect(new URL("/dashboard", request.url));
	}

	return NextResponse.next();
}

export const config = {
	matcher: ["/dashboard/:path*", "/admin/:path*"],
};
