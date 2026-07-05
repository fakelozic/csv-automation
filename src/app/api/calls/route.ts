import { NextResponse } from "next/server";
import { db } from "@/db";
import { calls } from "@/db/schema";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function DELETE(request: Request) {
    try {
        const session = await auth.api.getSession({
            headers: await headers()
        });

        if (!session || (session.user as any).role !== "admin") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await db.delete(calls);

        return NextResponse.json({ success: true, message: "All records deleted successfully." });
    } catch (error: any) {
        console.error("Error deleting records:", error);
        return NextResponse.json({ error: error.message || "Failed to delete records" }, { status: 500 });
    }
}
