"use client";
import Link from "next/link";
import { BookOpen, MessageSquare, BrainCircuit, Settings } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-16">
      <div className="max-w-3xl w-full text-center mb-12">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-indigo-600 rounded-2xl mb-6 shadow-lg shadow-indigo-900/50">
          <BookOpen className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-white mb-3">Learning AI Assistant</h1>
        <p className="text-gray-400 text-lg max-w-xl mx-auto">
          Your personal AI-powered educational companion. Learn at your own pace with
          adaptive roadmaps, interactive chat, and smart quizzes.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-3xl">
        <Link href="/chat" className="group bg-gray-900 border border-gray-800 hover:border-indigo-500 rounded-2xl p-6 flex flex-col items-center text-center transition-all duration-200 hover:shadow-lg hover:shadow-indigo-900/30">
          <MessageSquare className="w-10 h-10 text-indigo-400 mb-4 group-hover:text-indigo-300 transition-colors" />
          <h2 className="text-white font-semibold text-lg mb-2">AI Chat</h2>
          <p className="text-gray-500 text-sm">Chat with the AI, get learning roadmaps and personalized guidance.</p>
        </Link>

        <Link href="/quiz" className="group bg-gray-900 border border-gray-800 hover:border-violet-500 rounded-2xl p-6 flex flex-col items-center text-center transition-all duration-200 hover:shadow-lg hover:shadow-violet-900/30">
          <BrainCircuit className="w-10 h-10 text-violet-400 mb-4 group-hover:text-violet-300 transition-colors" />
          <h2 className="text-white font-semibold text-lg mb-2">Quiz</h2>
          <p className="text-gray-500 text-sm">Test your knowledge with AI-generated quizzes on any topic.</p>
        </Link>

        <Link href="/admin" className="group bg-gray-900 border border-gray-800 hover:border-emerald-500 rounded-2xl p-6 flex flex-col items-center text-center transition-all duration-200 hover:shadow-lg hover:shadow-emerald-900/30">
          <Settings className="w-10 h-10 text-emerald-400 mb-4 group-hover:text-emerald-300 transition-colors" />
          <h2 className="text-white font-semibold text-lg mb-2">Admin Panel</h2>
          <p className="text-gray-500 text-sm">Configure API key, model, level, and system prompt settings.</p>
        </Link>
      </div>

      <p className="mt-12 text-gray-600 text-sm">Powered by OpenRouter AI</p>
    </main>
  );
}
