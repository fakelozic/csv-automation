import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { CsvUploader } from "@/components/admin/CsvUploader";
import { ClearDataButton } from "@/components/admin/ClearDataButton";
import { UserPermissionsManager } from "@/components/admin/UserPermissionsManager";
import { db } from "@/db";
import { calls, user, files, filePermissions } from "@/db/schema";
import { sql } from "drizzle-orm";
import { ChevronLeft, ChevronRight, Users, Database } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EditableCallTable } from "@/components/shared/EditableCallTable";
import { AiProcessButton } from "@/components/shared/AiProcessButton";
import { ExportCsvButton } from "@/components/shared/ExportCsvButton";

export default async function AdminDashboardPage(props: { searchParams?: Promise<{ page?: string }> }) {
    const session = await auth.api.getSession({
        headers: await headers()
    });

    if (!session) {
        redirect("/login");
    }

    // @ts-ignore
    if (session.user.role !== "admin") {
        redirect("/dashboard");
    }

    // Await searchParams for Next.js 15 compatibility, fallback for older versions
    const searchParams = props.searchParams ? await props.searchParams : {};
    const page = parseInt(searchParams.page || "1") || 1;
    const pageSize = 100;
    const offset = (page - 1) * pageSize;

    // Fetch total count and paginated data
    const totalCountResult = await db.select({ count: sql<number>`count(*)` }).from(calls);
    const totalRecords = Number(totalCountResult[0]?.count) || 0;
    const totalPages = Math.ceil(totalRecords / pageSize);

    const recentCalls = await db.select().from(calls).limit(pageSize).offset(offset);
    
    // Fetch data for the user management tab
    const allUsers = await db.select().from(user);
    const allFiles = await db.select().from(files);
    const allPermissions = await db.select().from(filePermissions);

    return (
        <div className="flex flex-col min-h-screen p-8 bg-zinc-950 text-white font-sans">
            <h1 className="text-3xl font-bold mb-2 text-blue-400">Admin Dashboard</h1>
            <p className="mb-8 text-zinc-400">Welcome Administrator {session.user.name}</p>
            
            <Tabs defaultValue="data" className="w-full">
                <TabsList className="bg-zinc-900 border border-zinc-800 mb-8 p-1 h-12 w-full max-w-3xl grid grid-cols-3">
                    <TabsTrigger value="pending" className="h-full data-[state=active]:bg-zinc-800 data-[state=active]:text-white transition-all text-zinc-400">
                        <Database className="w-4 h-4 mr-2" /> Pending Data
                    </TabsTrigger>
                    <TabsTrigger value="completed" className="h-full data-[state=active]:bg-zinc-800 data-[state=active]:text-white transition-all text-zinc-400">
                        <Database className="w-4 h-4 mr-2" /> Completed Data
                    </TabsTrigger>
                    <TabsTrigger value="users" className="h-full data-[state=active]:bg-zinc-800 data-[state=active]:text-white transition-all text-zinc-400">
                        <Users className="w-4 h-4 mr-2" /> User Management
                    </TabsTrigger>
                </TabsList>
                
                <TabsContent value="pending" className="space-y-8 animate-in fade-in-50 duration-500">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-8">
                            <div className="p-6 border border-zinc-800 rounded-lg bg-zinc-900 shadow-xl">
                                <h2 className="text-xl font-semibold mb-4 text-zinc-100">Upload Call Data</h2>
                                <CsvUploader />
                            </div>
                        </div>

                        <div className="space-y-8">
                            <div className="p-6 border border-zinc-800 rounded-lg bg-zinc-900 shadow-xl">
                                <h2 className="text-xl font-semibold mb-4 text-zinc-100">System Status</h2>
                                <ul className="space-y-3 text-zinc-300">
                                    <li className="flex justify-between items-center bg-zinc-950/50 p-2 rounded">
                                        <span className="text-zinc-500">Auth</span> 
                                        <span className="text-green-400 font-mono text-sm">Online</span>
                                    </li>
                                    <li className="flex justify-between items-center bg-zinc-950/50 p-2 rounded">
                                        <span className="text-zinc-500">Database</span> 
                                        <span className="text-green-400 font-mono text-sm">Connected</span>
                                    </li>
                                    <li className="flex justify-between items-center bg-zinc-950/50 p-2 rounded">
                                        <span className="text-zinc-500">Records Loaded</span> 
                                        <span className="text-blue-400 font-mono text-sm">{totalRecords.toLocaleString()}</span>
                                    </li>
                                    <li className="flex justify-between items-center bg-zinc-950/50 p-2 rounded">
                                        <span className="text-zinc-500">Files Uploaded</span> 
                                        <span className="text-blue-400 font-mono text-sm">{allFiles.length}</span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 border border-zinc-800 rounded-lg bg-zinc-900 shadow-xl overflow-x-auto">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h2 className="text-xl font-semibold text-yellow-500">Incomplete Records (Pending Processing)</h2>
                                <div className="text-sm text-zinc-400 mt-1">
                                    Page {page} of {totalPages > 0 ? totalPages : 1}
                                </div>
                            </div>
                            <div className="flex gap-4 items-center">
                                {allFiles.length > 0 && <AiProcessButton fileIds={allFiles.map(f => f.id)} />}
                                {totalRecords > 0 && <ClearDataButton />}
                            </div>
                        </div>
                        
                        {recentCalls.filter(c => !c.callOutcome || c.callOutcome.trim() === "").length === 0 ? (
                            <div className="py-8 flex flex-col items-center justify-center border-2 border-dashed border-zinc-800 rounded-lg">
                                <Database className="w-8 h-8 text-zinc-700 mb-2" />
                                <p className="text-zinc-500 italic text-sm">No incomplete records on this page.</p>
                            </div>
                        ) : (
                            <EditableCallTable records={recentCalls.filter(c => !c.callOutcome || c.callOutcome.trim() === "")} />
                        )}
                        
                        {/* Pagination Controls */}
                        <div className="flex justify-end items-center space-x-2 mt-6">
                            {page > 1 ? (
                                <Link 
                                    href={`/admin?page=${page - 1}`} 
                                    className="p-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-md transition-colors text-zinc-300"
                                >
                                    <ChevronLeft className="w-5 h-5" />
                                </Link>
                            ) : (
                                <div className="p-2 bg-zinc-900 border border-zinc-800 rounded-md text-zinc-700 cursor-not-allowed">
                                    <ChevronLeft className="w-5 h-5" />
                                </div>
                            )}
                            
                            {page < totalPages ? (
                                <Link 
                                    href={`/admin?page=${page + 1}`} 
                                    className="p-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-md transition-colors text-zinc-300"
                                >
                                    <ChevronRight className="w-5 h-5" />
                                </Link>
                            ) : (
                                <div className="p-2 bg-zinc-900 border border-zinc-800 rounded-md text-zinc-700 cursor-not-allowed">
                                    <ChevronRight className="w-5 h-5" />
                                </div>
                            )}
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="completed" className="space-y-8 animate-in fade-in-50 duration-500">
                    <div className="p-6 border border-zinc-800 rounded-lg bg-zinc-900 shadow-xl overflow-x-auto">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h2 className="text-xl font-semibold text-green-500">Reviewed Records (AI Processed)</h2>
                            </div>
                            <div className="flex gap-4 items-center">
                                {totalRecords > 0 && <ExportCsvButton type="completed" />}
                                {totalRecords > 0 && <ClearDataButton />}
                            </div>
                        </div>
                        
                        {recentCalls.filter(c => c.callOutcome && c.callOutcome.trim() !== "").length === 0 ? (
                            <div className="py-8 flex flex-col items-center justify-center border-2 border-dashed border-zinc-800 rounded-lg">
                                <Database className="w-8 h-8 text-zinc-700 mb-2" />
                                <p className="text-zinc-500 italic text-sm">No reviewed records on this page.</p>
                            </div>
                        ) : (
                            <EditableCallTable records={recentCalls.filter(c => c.callOutcome && c.callOutcome.trim() !== "")} />
                        )}
                        
                        {/* Pagination Controls */}
                        <div className="flex justify-end items-center space-x-2 mt-6">
                            {page > 1 ? (
                                <Link 
                                    href={`/admin?page=${page - 1}`} 
                                    className="p-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-md transition-colors text-zinc-300"
                                >
                                    <ChevronLeft className="w-5 h-5" />
                                </Link>
                            ) : (
                                <div className="p-2 bg-zinc-900 border border-zinc-800 rounded-md text-zinc-700 cursor-not-allowed">
                                    <ChevronLeft className="w-5 h-5" />
                                </div>
                            )}
                            
                            {page < totalPages ? (
                                <Link 
                                    href={`/admin?page=${page + 1}`} 
                                    className="p-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-md transition-colors text-zinc-300"
                                >
                                    <ChevronRight className="w-5 h-5" />
                                </Link>
                            ) : (
                                <div className="p-2 bg-zinc-900 border border-zinc-800 rounded-md text-zinc-700 cursor-not-allowed">
                                    <ChevronRight className="w-5 h-5" />
                                </div>
                            )}
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="users" className="animate-in fade-in-50 duration-500">
                    <div className="p-6 border border-zinc-800 rounded-lg bg-zinc-900 shadow-xl">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-semibold text-zinc-100">User Management</h2>
                        </div>
                        <p className="text-zinc-400 mb-6 max-w-2xl">
                            Manage standard users and assign datasets to them for processing. When users log in, they will only have access to the data allocated to them.
                        </p>

                        <UserPermissionsManager 
                            users={allUsers}
                            files={allFiles}
                            permissions={allPermissions}
                        />
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
