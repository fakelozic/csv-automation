import { NextResponse } from "next/server";
import { db } from "@/db";
import { filePermissions } from "@/db/schema";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { and, eq } from "drizzle-orm";

export async function POST(request: Request) {
    try {
        const session = await auth.api.getSession({
            headers: await headers()
        });

        if (!session || (session.user as any).role !== "admin") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { userId, fileId } = await request.json();

        if (!userId || !fileId) {
            return NextResponse.json({ error: "Missing userId or fileId" }, { status: 400 });
        }

        await db.insert(filePermissions).values({
            userId,
            fileId,
        });

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error("Error adding permission:", error);
        return NextResponse.json({ error: error.message || "Failed to add permission" }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const session = await auth.api.getSession({
            headers: await headers()
        });

        if (!session || (session.user as any).role !== "admin") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { userId, fileId } = await request.json();

        if (!userId || !fileId) {
            return NextResponse.json({ error: "Missing userId or fileId" }, { status: 400 });
        }

        await db.delete(filePermissions)
            .where(and(eq(filePermissions.userId, userId), eq(filePermissions.fileId, fileId)));

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error("Error removing permission:", error);
        return NextResponse.json({ error: error.message || "Failed to remove permission" }, { status: 500 });
    }
}
