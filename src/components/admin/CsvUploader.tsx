"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { UploadCloud, File, CheckCircle, AlertCircle, Loader2 } from "lucide-react";

export function CsvUploader() {
    const router = useRouter();
    const [file, setFile] = useState<File | null>(null);
    const [customName, setCustomName] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [dragging, setDragging] = useState(false);
    const [status, setStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
    const [message, setMessage] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setDragging(true);
    };

    const handleDragLeave = () => {
        setDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragging(false);
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile && (droppedFile.name.endsWith('.csv') || droppedFile.name.endsWith('.xlsx') || droppedFile.name.endsWith('.xls'))) {
            setFile(droppedFile);
            setCustomName(droppedFile.name);
            setShowModal(true);
            setStatus("idle");
            setMessage("");
        } else {
            setStatus("error");
            setMessage("Please drop a valid .csv or .xlsx file.");
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setFile(e.target.files[0]);
            setCustomName(e.target.files[0].name);
            setShowModal(true);
            setStatus("idle");
            setMessage("");
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setStatus("uploading");
        setMessage("");

        const formData = new FormData();
        formData.append("file", file);
        formData.append("customName", customName);

        try {
            const res = await fetch("/api/upload", {
                method: "POST",
                body: formData,
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Upload failed");
            }

            setStatus("success");
            setMessage(`Successfully parsed and uploaded ${data.count} rows.`);
            setFile(null);
            if (fileInputRef.current) fileInputRef.current.value = "";
            
            // Refresh the server component to show new data
            router.refresh();
        } catch (error: any) {
            setStatus("error");
            setMessage(error.message || "An unexpected error occurred.");
        }
    };

    return (
        <div className="w-full">
            <div
                className={`border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center transition-colors cursor-pointer ${
                    dragging ? "border-blue-500 bg-blue-500/10" : "border-zinc-700 hover:border-zinc-500 hover:bg-zinc-800/50"
                } ${status === "uploading" ? "opacity-50 pointer-events-none" : ""}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
            >
                <input
                    type="file"
                    accept=".csv, .xlsx, .xls"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                />
                
                {file ? (
                    <div className="flex flex-col items-center text-center">
                        <File className="w-12 h-12 text-blue-400 mb-4" />
                        <p className="text-zinc-200 font-medium mb-1">{customName}</p>
                        <p className="text-zinc-500 text-sm mb-6">{(file.size / 1024).toFixed(2)} KB</p>
                        
                        <div className="flex gap-4">
                            <Button
                                variant="outline"
                                className="border-zinc-600 hover:bg-zinc-700"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setFile(null);
                                    if (fileInputRef.current) fileInputRef.current.value = "";
                                }}
                            >
                                Cancel
                            </Button>
                            <Button
                                className="bg-blue-600 hover:bg-blue-700 text-white"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleUpload();
                                }}
                                disabled={status === "uploading"}
                            >
                                {status === "uploading" ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Uploading...
                                    </>
                                ) : (
                                    "Upload & Parse"
                                )}
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center text-center text-zinc-400">
                        <UploadCloud className="w-12 h-12 mb-4 text-zinc-500" />
                        <p className="text-lg font-medium text-zinc-300 mb-1">Click or drag a CSV/XLSX file to upload</p>
                        <p className="text-sm">Maximum file size: 50MB</p>
                    </div>
                )}
            </div>

            {status === "success" && (
                <div className="mt-4 p-4 rounded-md bg-green-500/10 border border-green-500/20 flex items-center text-green-400">
                    <CheckCircle className="w-5 h-5 mr-3 flex-shrink-0" />
                    <p>{message}</p>
                </div>
            )}

            {status === "error" && (
                <div className="mt-4 p-4 rounded-md bg-red-500/10 border border-red-500/20 flex items-center text-red-400">
                    <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0" />
                    <p>{message}</p>
                </div>
            )}

            {showModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={(e) => e.stopPropagation()}>
                    <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-lg shadow-2xl w-full max-w-md animate-in fade-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
                        <h3 className="text-xl font-semibold mb-2 text-white">Upload Dataset</h3>
                        <p className="text-zinc-400 text-sm mb-4">You can rename this file before uploading it to the database so your team can identify it easily.</p>
                        <input 
                            value={customName}
                            onChange={e => setCustomName(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-700 text-white rounded p-3 mb-6 focus:ring-2 focus:ring-blue-500 outline-none"
                            autoFocus
                        />
                        <div className="flex justify-end gap-3">
                            <Button variant="outline" className="border-zinc-700 hover:bg-zinc-800 text-zinc-300" onClick={(e) => { e.stopPropagation(); setShowModal(false); setFile(null); if (fileInputRef.current) fileInputRef.current.value = ""; }}>Cancel</Button>
                            <Button onClick={(e) => { e.stopPropagation(); setShowModal(false); }} className="bg-blue-600 hover:bg-blue-700">Save & Continue</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
