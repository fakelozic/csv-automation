"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Trash2, Loader2 } from "lucide-react";

export function ClearDataButton() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const handleClear = async () => {
        if (!confirm("Are you sure you want to completely wipe all call records? This action cannot be undone.")) {
            return;
        }

        setLoading(true);
        try {
            const res = await fetch("/api/calls", { method: "DELETE" });
            if (!res.ok) throw new Error("Failed to clear data");
            
            router.refresh();
        } catch (error) {
            alert("An error occurred while clearing data.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Button 
            variant="destructive" 
            size="sm"
            onClick={handleClear} 
            disabled={loading}
            className="bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30"
        >
            {loading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
                <Trash2 className="w-4 h-4 mr-2" />
            )}
            Clear All Data
        </Button>
    );
}
