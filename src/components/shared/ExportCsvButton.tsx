"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ExportCsvButtonProps {
    type?: "completed" | "all";
}

export function ExportCsvButton({ type = "completed" }: ExportCsvButtonProps) {
    const [isExporting, setIsExporting] = useState(false);

    const handleExport = async () => {
        setIsExporting(true);
        try {
            const res = await fetch(`/api/export?type=${type}`);
            if (!res.ok) {
                const text = await res.text();
                alert(`Export failed: ${text}`);
                return;
            }

            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `exported_data_${type}.csv`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Export error", error);
            alert("Export failed due to a network error.");
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <Button 
            onClick={handleExport} 
            disabled={isExporting}
            className="bg-green-600 hover:bg-green-700 text-white"
        >
            {isExporting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
            Export {type === "completed" ? "Reviewed" : "All"} to CSV
        </Button>
    );
}
