"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Check, Loader2, Shield, ShieldOff } from "lucide-react";

type User = {
    id: string;
    name: string;
    email: string;
    role: string;
};

type File = {
    id: string;
    filename: string;
    uploadedAt: Date;
};

type Permission = {
    fileId: string;
    userId: string;
};

export function UserPermissionsManager({
    users,
    files,
    permissions
}: {
    users: User[];
    files: File[];
    permissions: Permission[];
}) {
    const router = useRouter();
    const [selectedUser, setSelectedUser] = useState<string | null>(null);
    const [loading, setLoading] = useState<Record<string, boolean>>({});

    const togglePermission = async (userId: string, fileId: string, hasAccess: boolean) => {
        const key = `${userId}-${fileId}`;
        setLoading(prev => ({ ...prev, [key]: true }));

        try {
            const res = await fetch("/api/permissions", {
                method: hasAccess ? "DELETE" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ userId, fileId })
            });

            if (!res.ok) throw new Error("Failed to update permission");
            
            router.refresh();
        } catch (error) {
            alert("An error occurred while updating permissions.");
        } finally {
            setLoading(prev => ({ ...prev, [key]: false }));
        }
    };

    return (
        <div className="space-y-6">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-zinc-700 text-zinc-400 text-xs uppercase tracking-wider">
                            <th className="p-3 font-semibold">Name</th>
                            <th className="p-3 font-semibold">Email</th>
                            <th className="p-3 font-semibold">Role</th>
                            <th className="p-3 font-semibold text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="text-sm">
                        {users.map((u) => (
                            <tr key={u.id} className="border-b border-zinc-800/50 hover:bg-zinc-800/40 transition-colors">
                                <td className="p-3 text-zinc-200 font-medium">{u.name}</td>
                                <td className="p-3 text-zinc-400">{u.email}</td>
                                <td className="p-3">
                                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                                        u.role === 'admin' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' : 
                                        'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                    }`}>
                                        {u.role.toUpperCase()}
                                    </span>
                                </td>
                                <td className="p-3 text-right">
                                    <button 
                                        onClick={() => setSelectedUser(selectedUser === u.id ? null : u.id)}
                                        className={`text-xs px-3 py-1.5 rounded transition-colors border ${
                                            selectedUser === u.id 
                                            ? 'bg-zinc-200 text-zinc-900 border-zinc-200 hover:bg-zinc-300' 
                                            : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border-zinc-700'
                                        }`}
                                    >
                                        {selectedUser === u.id ? 'Close' : 'Manage Access'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {users.length === 0 && (
                            <tr>
                                <td colSpan={4} className="p-4 text-center text-zinc-500 italic">No users found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {selectedUser && (
                <div className="p-6 border border-zinc-700 rounded-lg bg-zinc-950 shadow-inner mt-4 animate-in slide-in-from-top-4 duration-300">
                    <h3 className="text-lg font-medium text-white mb-4">
                        Data Access for {users.find(u => u.id === selectedUser)?.name}
                    </h3>
                    
                    {users.find(u => u.id === selectedUser)?.role === 'admin' ? (
                        <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded flex items-center text-purple-300">
                            <Shield className="w-5 h-5 mr-3 flex-shrink-0" />
                            <p>This user is an Admin and automatically has access to all datasets.</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {files.length === 0 ? (
                                <p className="text-zinc-500 italic">No datasets have been uploaded yet.</p>
                            ) : (
                                files.map(file => {
                                    const hasAccess = permissions.some(p => p.fileId === file.id && p.userId === selectedUser);
                                    const isUpdating = loading[`${selectedUser}-${file.id}`];
                                    
                                    return (
                                        <div key={file.id} className="flex items-center justify-between p-3 border border-zinc-800 rounded bg-zinc-900/50">
                                            <div className="flex flex-col">
                                                <span className="font-medium text-zinc-200">{file.filename}</span>
                                                <span className="text-xs text-zinc-500">ID: <span className="font-mono">{file.id}</span> • Uploaded: {new Date(file.uploadedAt).toLocaleDateString()}</span>
                                            </div>
                                            
                                            <Button
                                                size="sm"
                                                variant={hasAccess ? "default" : "outline"}
                                                onClick={() => togglePermission(selectedUser, file.id, hasAccess)}
                                                disabled={isUpdating}
                                                className={hasAccess ? "bg-green-600 hover:bg-green-700 text-white" : "border-zinc-700 text-zinc-400 hover:text-white hover:bg-zinc-800"}
                                            >
                                                {isUpdating ? (
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                ) : hasAccess ? (
                                                    <>
                                                        <Shield className="w-4 h-4 mr-2" /> Access Granted
                                                    </>
                                                ) : (
                                                    <>
                                                        <ShieldOff className="w-4 h-4 mr-2" /> No Access
                                                    </>
                                                )}
                                            </Button>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
