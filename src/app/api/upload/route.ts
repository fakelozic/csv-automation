import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { calls, files } from "@/db/schema";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import { headers } from "next/headers";

export async function POST(request: Request) {
    try {
        const session = await auth.api.getSession({
            headers: await headers()
        });

        // @ts-ignore
        if (!session || session.user.role !== "admin") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const formData = await request.formData();
        const file = formData.get("file") as File;
        const customName = formData.get("customName") as string;
        
        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 });
        }

        const fileName = (customName || file.name).toLowerCase();
        let rawData: any[] = [];

        if (fileName.endsWith('.csv')) {
            const text = await file.text();
            const parsed = Papa.parse(text, {
                header: true,
                skipEmptyLines: true,
            });
            if (parsed.errors.length > 0) {
                return NextResponse.json({ error: "Failed to parse CSV", details: parsed.errors }, { status: 400 });
            }
            rawData = parsed.data;
        } else if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
            const buffer = await file.arrayBuffer();
            const workbook = XLSX.read(buffer, { type: "buffer" });
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];
            rawData = XLSX.utils.sheet_to_json(worksheet, { defval: "" });
        } else {
            return NextResponse.json({ error: "Unsupported file format. Please upload .csv or .xlsx" }, { status: 400 });
        }

        // Create file record
        const fileRecord = await db.insert(files).values({
            filename: (customName || file.name)
        }).returning({ id: files.id });
        
        const fileId = fileRecord[0].id;

        // Map and validate data
        const mappedData = rawData.map((row: any) => {
            return {
                id: crypto.randomUUID(), // Always generate a new UUID for the primary key
                fileId: fileId,
                callId: String(row["Call ID"]) || null,
                firstName: row["First Name"] || null,
                lastName: row["Last Name"] || null,
                phoneNumber: parseInt(row["Phone Number"]) || null,
                city: row["City"] || null,
                state: row["State"] || null,
                date: row["Date"] || null,
                duration: parseInt(row["Duration"]) || 0,
                cost: parseFloat(row["Cost"]) || 0,
                revenue: parseFloat(row["Revenue"]) || 0,
                agentName: row["Agent Name"] || null,
                callOutcome: row["Call Outcome"] || null,
                transcript: row["Transcript"] || null,
                summary: row["Summary"] || null,
                affiliate: row["Affiliate"] || (Math.random() > 0.5 ? 'echo' : 'delta'),
            };
        });

        // Insert in chunks to avoid overwhelming the database
        const chunkSize = 500;
        for (let i = 0; i < mappedData.length; i += chunkSize) {
            const chunk = mappedData.slice(i, i + chunkSize);
            await db.insert(calls).values(chunk);
        }

        return NextResponse.json({ success: true, count: mappedData.length, fileId });

    } catch (error: any) {
        console.error("Upload error:", error);
        return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
    }
}
