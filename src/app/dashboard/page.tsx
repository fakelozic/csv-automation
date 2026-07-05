import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { calls, filePermissions } from "@/db/schema";
import { eq, inArray } from "drizzle-orm";
import { EditableCallTable } from "@/components/shared/EditableCallTable";
import { AiProcessButton } from "@/components/shared/AiProcessButton";
import { ExportCsvButton } from "@/components/shared/ExportCsvButton";
import { Database, LogOut } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default async function DashboardPage() {
    const session = await auth.api.getSession({
        headers: await headers()
    });

    if (!session) {
        redirect("/login");
    }

    // Get the files the user has access to
    const permissions = await db.select({ fileId: filePermissions.fileId })
        .from(filePermissions)
        .where(eq(filePermissions.userId, session.user.id));
        
    const allowedFileIds = permissions.map(p => p.fileId);
    
    // Fetch records if the user has access to any files
    let userRecords: any[] = [];
    if (allowedFileIds.length > 0) {
        userRecords = await db.select()
            .from(calls)
            .where(inArray(calls.fileId, allowedFileIds))
            .limit(100); // Simple limit for now
    }

    return (
        <div className="flex flex-col min-h-screen p-8 bg-zinc-950 text-white font-sans">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-blue-400">User Dashboard</h1>
                    <p className="text-zinc-400">Welcome back, {session.user.name}</p>
                </div>
                
                <div className="flex gap-4 items-center">
                    <span className="px-3 py-1 bg-zinc-900 border border-zinc-800 rounded text-sm text-zinc-300">
                        {session.user.email}
                    </span>
                    {/* Role redirect is handled, but if admin visits, they should really be on /admin */}
                </div>
            </div>

            <Tabs defaultValue="pending" className="w-full">
                <TabsList className="bg-zinc-900 border border-zinc-800 mb-8 p-1 h-12 w-full max-w-md grid grid-cols-2">
                    <TabsTrigger value="pending" className="h-full data-[state=active]:bg-zinc-800 data-[state=active]:text-white transition-all text-zinc-400">
                        <Database className="w-4 h-4 mr-2" /> Pending Data
                    </TabsTrigger>
                    <TabsTrigger value="completed" className="h-full data-[state=active]:bg-zinc-800 data-[state=active]:text-white transition-all text-zinc-400">
                        <Database className="w-4 h-4 mr-2" /> Completed Data
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="pending" className="space-y-8 animate-in fade-in-50 duration-500">
                    <div className="p-6 border border-zinc-800 rounded-lg bg-zinc-900 shadow-xl overflow-x-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-semibold text-yellow-500">Incomplete Records (Pending Processing)</h2>
                            {allowedFileIds.length > 0 && <AiProcessButton fileIds={allowedFileIds} />}
                        </div>
                        
                        {allowedFileIds.length === 0 ? (
                            <div className="py-12 flex flex-col items-center justify-center border-2 border-dashed border-zinc-800 rounded-lg bg-zinc-950/50">
                                <Database className="w-12 h-12 text-zinc-700 mb-4" />
                                <p className="text-zinc-400 font-medium">No datasets assigned yet.</p>
                                <p className="text-zinc-500 text-sm mt-2">Please ask your administrator to grant you access to a dataset.</p>
                            </div>
                        ) : userRecords.filter(c => !c.callOutcome || c.callOutcome.trim() === "").length === 0 ? (
                            <div className="py-12 flex flex-col items-center justify-center border-2 border-dashed border-zinc-800 rounded-lg bg-zinc-950/50">
                                <Database className="w-12 h-12 text-zinc-700 mb-4" />
                                <p className="text-zinc-400 font-medium">No incomplete records.</p>
                            </div>
                        ) : (
                            <EditableCallTable records={userRecords.filter(c => !c.callOutcome || c.callOutcome.trim() === "")} />
                        )}
                    </div>
                </TabsContent>

                <TabsContent value="completed" className="space-y-8 animate-in fade-in-50 duration-500">
                    <div className="p-6 border border-zinc-800 rounded-lg bg-zinc-900 shadow-xl overflow-x-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-semibold text-green-500">Reviewed Records (AI Processed)</h2>
                            <ExportCsvButton type="completed" />
                        </div>
                        
                        {userRecords.filter(c => c.callOutcome && c.callOutcome.trim() !== "").length === 0 ? (
                            <div className="py-12 flex flex-col items-center justify-center border-2 border-dashed border-zinc-800 rounded-lg bg-zinc-950/50">
                                <Database className="w-12 h-12 text-zinc-700 mb-4" />
                                <p className="text-zinc-400 font-medium">No reviewed records.</p>
                            </div>
                        ) : (
                            <EditableCallTable records={userRecords.filter(c => c.callOutcome && c.callOutcome.trim() !== "")} />
                        )}
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
