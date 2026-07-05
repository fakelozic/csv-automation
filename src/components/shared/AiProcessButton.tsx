"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2 } from "lucide-react";

export function AiProcessButton({ fileIds }: { fileIds: string[] }) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState("");
    const selectedModel = "gemma4:e4b";

    const handleProcess = async () => {
        if (fileIds.length === 0) return;
        

        setLoading(true);
        setProgress(`Initializing ${selectedModel}...`);
        
        try {
            let totalProcessed = 0;
            // Process each file
            for (const fileId of fileIds) {
                let keepProcessing = true;
                
                // Process in batches until complete
                while (keepProcessing) {
                    setProgress(`Processing records (Processed: ${totalProcessed})...`);
                    const res = await fetch("/api/process", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ fileId, modelName: selectedModel })
                    });
                    
                    if (!res.ok) {
                        const err = await res.json();
                        if (res.status === 429 || (err.error && err.error.includes("429"))) {
                            setProgress("Rate limit reached. Cooling down for 25 seconds...");
                            await new Promise(resolve => setTimeout(resolve, 25000));
                            continue; // Retry the same request after sleeping
                        } else {
                            throw new Error(err.error || "Processing failed");
                        }
                    }
                    
                    const data = await res.json();
                    if (data.processedCount === 0) {
                        keepProcessing = false; // No more records to process for this file
                    } else {
                        totalProcessed += data.processedCount;
                        router.refresh(); // Refresh table to show newly processed data
                        
                        // Add a tiny delay between normal requests for UI breathing room
                        setProgress(`Processed ${totalProcessed}. Waiting...`);
                        await new Promise(resolve => setTimeout(resolve, 500));
                    }
                }
            }
            
            setProgress(`Done! Processed ${totalProcessed} records using ${selectedModel}.`);
            setTimeout(() => setProgress(""), 4000);
        } catch (error: any) {
            alert(`Error: ${error.message}`);
            setProgress("Error occurred");
            setTimeout(() => setProgress(""), 3000);
        } finally {
            setLoading(false);
        }
    };

    if (fileIds.length === 0) return null;

    return (
        <div className="flex items-center gap-3">
            {progress && <span className="text-sm text-blue-400 animate-pulse font-medium">{progress}</span>}
            
            <Button 
                onClick={handleProcess} 
                disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-[0_0_15px_rgba(79,70,229,0.5)] transition-all hover:shadow-[0_0_25px_rgba(79,70,229,0.7)]"
            >
                {loading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                    <Sparkles className="w-4 h-4 mr-2 text-yellow-300" />
                )}
                {loading ? "AI is Analyzing..." : "Process Data with AI"}
            </Button>
        </div>
    );
}
