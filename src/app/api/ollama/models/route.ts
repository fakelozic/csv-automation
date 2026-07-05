import { NextResponse } from "next/server";

export async function GET() {
    try {
        const response = await fetch("http://127.0.0.1:11434/api/tags");
        if (!response.ok) {
            throw new Error(`Failed to fetch from Ollama: ${response.status}`);
        }
        
        const data = await response.json();
        return NextResponse.json({ models: data.models || [] });
    } catch (error: any) {
        console.error("Error fetching Ollama models:", error);
        return NextResponse.json({ error: "Could not connect to local Ollama instance." }, { status: 500 });
    }
}
