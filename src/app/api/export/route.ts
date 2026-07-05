import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { db } from "@/db";
import { calls, filePermissions } from "@/db/schema";
import { isNotNull, notIlike, and, inArray, eq } from "drizzle-orm";

export async function GET(request: Request) {
    try {
        const session = await auth.api.getSession({
            headers: await headers()
        });

        if (!session) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const url = new URL(request.url);
        const type = url.searchParams.get("type") || "completed";

        let records: any[] = [];
        const isCompletedCond = and(isNotNull(calls.callOutcome), notIlike(calls.callOutcome, ""));

        // @ts-ignore
        if (session.user.role === "admin") {
            if (type === "completed") {
                records = await db.select().from(calls).where(isCompletedCond);
            } else {
                records = await db.select().from(calls);
            }
        } else {
            // User can only export their own assigned files
            const permissions = await db.select({ fileId: filePermissions.fileId })
                .from(filePermissions)
                .where(eq(filePermissions.userId, session.user.id));
            
            const allowedFileIds = permissions.map(p => p.fileId);
            if (allowedFileIds.length === 0) {
                return new NextResponse("No data assigned", { status: 400 });
            }

            const userCond = inArray(calls.fileId, allowedFileIds);
            
            if (type === "completed") {
                records = await db.select().from(calls).where(and(userCond, isCompletedCond));
            } else {
                records = await db.select().from(calls).where(userCond);
            }
        }

        if (records.length === 0) {
            return new NextResponse("No data to export", { status: 404 });
        }

        // Convert to CSV
        const headersList = Object.keys(records[0]).filter(k => k !== "id" && k !== "fileId");
        const csvRows = [headersList.join(",")];

        for (const row of records) {
            const values = headersList.map(header => {
                let val = row[header];
                if (val === null || val === undefined) val = "";
                // Escape quotes
                val = String(val).replace(/"/g, '""');
                return `"${val}"`;
            });
            csvRows.push(values.join(","));
        }

        const csvData = csvRows.join("\n");

        return new NextResponse(csvData, {
            headers: {
                "Content-Type": "text/csv",
                "Content-Disposition": `attachment; filename="exported_data_${type}.csv"`,
            }
        });

    } catch (error) {
        console.error("Export error:", error);
        return new NextResponse("Internal Server Error", { status: 500 });
    }
}
