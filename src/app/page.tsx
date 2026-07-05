import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="relative flex flex-col min-h-screen items-center justify-center bg-zinc-950 p-4 overflow-hidden">
      {/* Premium Ambient Background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-600/20 rounded-full blur-[120px] opacity-50 animate-pulse pointer-events-none" />
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[100px] opacity-40 pointer-events-none" />
      
      <div className="relative z-10 text-center space-y-8 max-w-3xl animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="inline-flex items-center rounded-full border border-zinc-800 bg-zinc-900/50 px-4 py-1.5 text-sm font-medium text-zinc-300 backdrop-blur-md mb-4">
          <span className="flex h-2 w-2 rounded-full bg-blue-500 mr-2 animate-pulse"></span>
          Now powered by local Ollama AI
        </div>
        
        <h1 className="text-6xl font-extrabold tracking-tight text-white sm:text-7xl lg:text-8xl">
          CSV <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">Automation</span>
        </h1>
        <p className="text-lg sm:text-xl text-zinc-400 max-w-2xl mx-auto font-light leading-relaxed">
          Upload, parse, and manage your datasets with ease. Execute intelligent extraction via local AI models, completely offline and instantly fast.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
          <Link href="/login" className="w-full sm:w-auto">
            <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white px-8 py-7 text-lg rounded-full shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all hover:shadow-[0_0_30px_rgba(37,99,235,0.6)] hover:scale-105">
              Sign In to Dashboard
            </Button>
          </Link>
          <Link href="/register" className="w-full sm:w-auto">
            <Button variant="outline" className="w-full text-zinc-300 border-zinc-700 bg-zinc-900/50 backdrop-blur-sm hover:bg-zinc-800 hover:text-white px-8 py-7 text-lg rounded-full transition-all hover:scale-105">
              Create Account
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
