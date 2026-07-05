import { NextResponse } from "next/server";
import { db } from "@/db";
import { calls, filePermissions } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { fileId, modelName } = await request.json();

    if (!fileId) {
      return NextResponse.json({ error: "Missing fileId" }, { status: 400 });
    }

    const targetModel = modelName || "gemma4:e4b";

    // Verify user has access to this file if they are not an admin
    // @ts-ignore
    if (session.user.role !== "admin") {
      const hasAccess = await db
        .select()
        .from(filePermissions)
        .where(
          and(
            eq(filePermissions.userId, session.user.id),
            eq(filePermissions.fileId, fileId),
          ),
        );

      if (hasAccess.length === 0) {
        return NextResponse.json(
          { error: "Forbidden: You don't have access to this file" },
          { status: 403 },
        );
      }
    }

    // Fetch calls for this file
    const fileCalls = await db
      .select()
      .from(calls)
      .where(eq(calls.fileId, fileId));

    if (fileCalls.length === 0) {
      return NextResponse.json({
        message: "No records found for this file, skipping.",
        processedCount: 0,
      });
    }

    // We will process a batch of records (e.g. first 20 that need processing to avoid long timeouts)
    // In a real production app, this should be a background queue.
    const callsToProcess = fileCalls.filter(
      (c) =>
        c.transcript &&
        c.transcript.trim() !== "" &&
        (!c.callOutcome || c.callOutcome.trim() === ""),
    );

    // Take up to 10 for this synchronous request to prevent Vercel/Next.js timeout (which is 15-60s)
    const batch = callsToProcess.slice(0, 10);

    if (batch.length === 0) {
      return NextResponse.json({
        message: "All records are already processed or lack transcripts.",
        processedCount: 0,
      });
    }

    const prompt = `
You are an expert data extraction assistant analyzing call center transcripts.
Below are several transcripts with their corresponding IDs.
For each transcript, extract and determine the following:
1. "summary": A brief 1-2 sentence summary of the call.
2. "callOutcome": Must be exactly one of: "Appointment Scheduled", "Call Dropped", "Not Interested", "Voicemail", "Follow-up", or "Resolved".
3. "endedPositive": A boolean (true or false). Is the overall tone at the end of the call positive or satisfied?

Respond STRICTLY with a valid JSON array of objects. Do not include markdown formatting.
Each object in the array must match this exact schema:
[
  {
    "id": "the call id provided",
    "summary": "string",
    "callOutcome": "string",
    "endedPositive": boolean
  }
]
`;

    let processedCount = 0;

    try {
      // Prepare the batch input string
      const transcriptsText = batch.map((c, index) => `Call ID: ${c.id}\nTranscript:\n${c.transcript}\n---`).join("\n\n");

      // Call local Ollama API once for the whole batch
      let responseJson: any;
      try {
        const res = await fetch("http://127.0.0.1:11434/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: targetModel,
            messages: [
              {
                role: "user",
                content: prompt + "\n\nTranscripts to process:\n" + transcriptsText
              }
            ],
            format: "json",
            stream: false,
            options: {
              temperature: 0.2
            }
          })
        });

        if (!res.ok) {
           const errorText = await res.text();
           throw new Error(`Failed to fetch from Ollama: ${errorText}`);
        }

        responseJson = await res.json();
      } catch (e: any) {
        throw e;
      }

      // Ollama returns text in message.content
      let jsonText = responseJson?.message?.content;

      if (jsonText) {
        // Remove potential markdown blocks and extract only the array
        const startIndex = jsonText.indexOf('[');
        const endIndex = jsonText.lastIndexOf(']');
        
        if (startIndex !== -1 && endIndex !== -1) {
            jsonText = jsonText.substring(startIndex, endIndex + 1);
        }
        
        const parsedArray = JSON.parse(jsonText);

        if (Array.isArray(parsedArray)) {
          // Process each result in the array
          for (const parsed of parsedArray) {
            // Find the original call record in the batch
            const originalCall = batch.find(c => c.id === parsed.id);
            if (!originalCall) continue;

            let finalCost = 5.0; // standard cost
            let finalRevenue = 0;

            if (originalCall.affiliate === "echo") {
              // Echo Logic: purely duration-based
              if (originalCall.duration && originalCall.duration >= 200) {
                finalRevenue = 50.0;
              }
            } else if (originalCall.affiliate === "delta") {
              // Delta Logic: AI determines if call ended positively
              if (parsed.endedPositive) {
                finalRevenue = 50.0;
              }
            }

            await db
              .update(calls)
              .set({
                summary: parsed.summary,
                callOutcome: parsed.callOutcome,
                cost: finalCost,
                revenue: finalRevenue,
                isPositiveIntent: parsed.endedPositive || false,
              })
              .where(eq(calls.id, originalCall.id));

            processedCount++;
          }
        }
      }
    } catch (err: any) {
      console.error(`Failed to process batch:`, err);
      if (err.status === 429 || err.isRateLimit) {
        // If we hit a rate limit, return 429 immediately so the frontend knows to pause and retry
        return NextResponse.json({ error: err.message }, { status: 429 });
      }
      throw err;
    }
    return NextResponse.json({
      success: true,
      message: `Successfully processed ${processedCount} records using local Ollama.`,
      processedCount,
      remainingToProcess: callsToProcess.length - processedCount,
    });
  } catch (error: any) {
    console.error("AI Processing error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process with AI" },
      { status: 500 },
    );
  }
}
