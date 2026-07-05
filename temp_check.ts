import { config } from "dotenv";
config();
import { db } from "./src/db";
import { calls, filePermissions } from "./src/db/schema";
import { isNotNull, isNull, eq } from "drizzle-orm";

async function run() {
    try {
        const allCalls = await db.select().from(calls).limit(10);
        console.log("Total calls sampled:", allCalls.length);
        
        let pendingCalls = 0;
        for (const c of allCalls) {
            if (c.transcript && c.transcript.trim() !== "" && (!c.callOutcome || c.callOutcome.trim() === "")) {
                pendingCalls++;
            }
        }
        console.log("Pending calls in sample:", pendingCalls);

        if (allCalls.length > 0) {
            console.log("First call ID:", allCalls[0].id);
            console.log("First call Transcript:", allCalls[0].transcript ? allCalls[0].transcript.substring(0, 50) : null);
        }
    } catch (e) {
        console.error("DB Error:", e);
    }
    process.exit(0);
}
run();
