"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Edit2, Save, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type CallRecord = {
    id: string;
    callId: string | null;
    firstName: string | null;
    lastName: string | null;
    phoneNumber: number | null;
    city: string | null;
    state: string | null;
    agentName: string | null;
    callOutcome: string | null;
    cost: number | null;
    revenue: number | null;
    duration: number | null;
    affiliate: string | null;
    isPositiveIntent: boolean | null;
};

export function EditableCallTable({
    records
}: {
    records: CallRecord[];
}) {
    const router = useRouter();
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState<Partial<CallRecord>>({});
    const [isSaving, setIsSaving] = useState(false);

    const startEditing = (record: CallRecord) => {
        setEditingId(record.id);
        setEditForm(record);
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditForm({});
    };

    const handleSave = async (id: string) => {
        setIsSaving(true);
        try {
            const res = await fetch(`/api/calls/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(editForm),
            });

            if (!res.ok) throw new Error("Failed to update record");
            
            setEditingId(null);
            router.refresh(); // Refresh server component data
        } catch (error) {
            alert("Error saving record.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse mb-6">
                <thead>
                    <tr className="border-b border-zinc-700 text-zinc-400 text-xs uppercase tracking-wider">
                        <th className="p-3 font-semibold">Call ID</th>
                        <th className="p-3 font-semibold">Customer</th>
                        <th className="p-3 font-semibold">Phone</th>
                        <th className="p-3 font-semibold">Location</th>
                        <th className="p-3 font-semibold">Agent</th>
                        <th className="p-3 font-semibold">Affiliate</th>
                        <th className="p-3 font-semibold">Billing Logic</th>
                        <th className="p-3 font-semibold">Outcome</th>
                        <th className="p-3 font-semibold">Cost / Rev</th>
                        <th className="p-3 font-semibold">Duration</th>
                        <th className="p-3 font-semibold text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="text-sm">
                    {records.map((c) => {
                        const isEditing = editingId === c.id;

                        return (
                            <tr key={c.id} className={`border-b border-zinc-800/50 transition-colors ${isEditing ? 'bg-zinc-800/60' : 'hover:bg-zinc-800/40'}`}>
                                <td className="p-3 text-zinc-300 font-mono text-xs">
                                    {c.callId}
                                </td>
                                
                                <td className="p-3 text-zinc-200 font-medium">
                                    {isEditing ? (
                                        <div className="flex gap-2">
                                            <input 
                                                className="w-20 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs" 
                                                value={editForm.firstName || ''} 
                                                onChange={e => setEditForm({...editForm, firstName: e.target.value})}
                                            />
                                            <input 
                                                className="w-24 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs" 
                                                value={editForm.lastName || ''} 
                                                onChange={e => setEditForm({...editForm, lastName: e.target.value})}
                                            />
                                        </div>
                                    ) : (
                                        `${c.firstName} ${c.lastName}`
                                    )}
                                </td>
                                
                                <td className="p-3 text-zinc-400 font-mono text-xs">
                                    {isEditing ? (
                                        <input 
                                            type="number"
                                            className="w-28 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs" 
                                            value={editForm.phoneNumber || ''} 
                                            onChange={e => setEditForm({...editForm, phoneNumber: parseInt(e.target.value) || 0})}
                                        />
                                    ) : (
                                        c.phoneNumber
                                    )}
                                </td>
                                
                                <td className="p-3 text-zinc-400">
                                    {isEditing ? (
                                        <div className="flex gap-2">
                                            <input 
                                                className="w-20 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs" 
                                                value={editForm.city || ''} 
                                                onChange={e => setEditForm({...editForm, city: e.target.value})}
                                            />
                                            <input 
                                                className="w-16 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs" 
                                                value={editForm.state || ''} 
                                                onChange={e => setEditForm({...editForm, state: e.target.value})}
                                            />
                                        </div>
                                    ) : (
                                        `${c.city}, ${c.state}`
                                    )}
                                </td>
                                
                                <td className="p-3 text-blue-300 font-medium">
                                    {isEditing ? (
                                        <input 
                                            className="w-24 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs" 
                                            value={editForm.agentName || ''} 
                                            onChange={e => setEditForm({...editForm, agentName: e.target.value})}
                                        />
                                    ) : (
                                        c.agentName
                                    )}
                                </td>

                                <td className="p-3">
                                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                                        c.affiliate === 'echo' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' :
                                        c.affiliate === 'delta' ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30' :
                                        'bg-zinc-800 text-zinc-400'
                                    }`}>
                                        {c.affiliate || 'none'}
                                    </span>
                                </td>

                                <td className="p-3">
                                    {c.affiliate === 'echo' ? (
                                        <span className={`px-2 py-1 rounded text-[10px] border ${c.duration && c.duration >= 200 ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-zinc-800/50 text-zinc-400 border-zinc-700/50'}`}>
                                            Duration: {c.duration}s {c.duration && c.duration >= 200 ? '(Billed)' : '(Skipped)'}
                                        </span>
                                    ) : c.affiliate === 'delta' ? (
                                        <span className={`px-2 py-1 rounded text-[10px] border ${c.isPositiveIntent ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                                            Intent: {c.isPositiveIntent ? 'Positive (Billed)' : 'Negative (Skipped)'}
                                        </span>
                                    ) : (
                                        <span className="text-zinc-600 text-[10px]">-</span>
                                    )}
                                </td>
                                
                                <td className="p-3">
                                    {isEditing ? (
                                        <select 
                                            className="bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs text-zinc-200"
                                            value={editForm.callOutcome || ''}
                                            onChange={e => setEditForm({...editForm, callOutcome: e.target.value})}
                                        >
                                            <option value="Appointment Scheduled">Appointment Scheduled</option>
                                            <option value="Call Dropped">Call Dropped</option>
                                            <option value="Not Interested">Not Interested</option>
                                            <option value="Voicemail">Voicemail</option>
                                            <option value="Follow-up">Follow-up</option>
                                        </select>
                                    ) : (
                                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                                            c.callOutcome === 'Appointment Scheduled' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 
                                            c.callOutcome === 'Call Dropped' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                                            'bg-zinc-800 text-zinc-300 border-zinc-700'
                                        }`}>
                                            {c.callOutcome}
                                        </span>
                                    )}
                                </td>
                                
                                <td className="p-3 text-zinc-300 font-mono text-xs">
                                    {isEditing ? (
                                        <div className="flex gap-2 items-center">
                                            $<input 
                                                type="number" step="0.01"
                                                className="w-16 bg-zinc-900 border border-zinc-700 rounded px-1 py-1 text-xs text-red-400" 
                                                value={editForm.cost || 0} 
                                                onChange={e => setEditForm({...editForm, cost: parseFloat(e.target.value) || 0})}
                                            />
                                            / $<input 
                                                type="number" step="0.01"
                                                className="w-16 bg-zinc-900 border border-zinc-700 rounded px-1 py-1 text-xs text-green-400" 
                                                value={editForm.revenue || 0} 
                                                onChange={e => setEditForm({...editForm, revenue: parseFloat(e.target.value) || 0})}
                                            />
                                        </div>
                                    ) : (
                                        <><span className="text-red-400">${c.cost}</span> / <span className="text-green-400">${c.revenue}</span></>
                                    )}
                                </td>
                                
                                <td className="p-3 text-zinc-400 font-mono text-xs">
                                    {isEditing ? (
                                        <div className="flex items-center gap-1">
                                            <input 
                                                type="number"
                                                className="w-16 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs" 
                                                value={editForm.duration || 0} 
                                                onChange={e => setEditForm({...editForm, duration: parseInt(e.target.value) || 0})}
                                            />s
                                        </div>
                                    ) : (
                                        `${c.duration}s`
                                    )}
                                </td>

                                <td className="p-3 text-right">
                                    {isEditing ? (
                                        <div className="flex justify-end gap-2">
                                            <Button size="sm" variant="ghost" onClick={cancelEditing} className="h-7 w-7 p-0 text-zinc-400 hover:text-white">
                                                <X className="h-4 w-4" />
                                            </Button>
                                            <Button size="sm" variant="default" onClick={() => handleSave(c.id)} disabled={isSaving} className="h-7 w-7 p-0 bg-blue-600 hover:bg-blue-700">
                                                {isSaving ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
                                            </Button>
                                        </div>
                                    ) : (
                                        <Button size="sm" variant="ghost" onClick={() => startEditing(c)} className="h-7 w-7 p-0 text-zinc-500 hover:text-white">
                                            <Edit2 className="h-4 w-4" />
                                        </Button>
                                    )}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
