"use client";
import { useState, useEffect } from "react";
import { Settings, Key, Cpu, GraduationCap, MessageSquareDiff, Plus, Trash2, Save, LogIn, Eye, EyeOff, ArrowLeft, Check } from "lucide-react";
import Link from "next/link";

interface ModelOption {
  id: string;
  name: string;
}

interface AppSettings {
  apiKey: string;
  model: string;
  level: string;
  systemPrompt: string;
  models: ModelOption[];
}

const LEVELS = [
  { id: "beginner", label: "Beginner", desc: "Simple explanations, lots of examples", color: "emerald" },
  { id: "intermediate", label: "Intermediate", desc: "Balanced theory and practice", color: "yellow" },
  { id: "advanced", label: "Advanced", desc: "Deep dives, technical details", color: "red" },
];

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);

  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [newModelId, setNewModelId] = useState("");
  const [newModelName, setNewModelName] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const token = typeof window !== "undefined" ? sessionStorage.getItem("admin_token") : null;

  useEffect(() => {
    if (token === "admin:admin") setAuthed(true);
  }, [token]);

  useEffect(() => {
    if (authed) fetchSettings();
  }, [authed]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (res.ok) {
      const data = await res.json();
      sessionStorage.setItem("admin_token", data.token);
      setAuthed(true);
    } else {
      setLoginError("Invalid username or password.");
    }
  }

  async function fetchSettings() {
    const res = await fetch("/api/admin/settings", {
      headers: { "x-admin-auth": "admin:admin" },
    });
    if (res.ok) setSettings(await res.json());
  }

  async function handleSave() {
    if (!settings) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-auth": "admin:admin",
        },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      } else {
        setError("Failed to save settings.");
      }
    } finally {
      setSaving(false);
    }
  }

  function addModel() {
    if (!newModelId.trim() || !newModelName.trim() || !settings) return;
    setSettings({
      ...settings,
      models: [...settings.models, { id: newModelId.trim(), name: newModelName.trim() }],
    });
    setNewModelId("");
    setNewModelName("");
  }

  function removeModel(id: string) {
    if (!settings) return;
    setSettings({ ...settings, models: settings.models.filter((m) => m.id !== id) });
  }

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="flex items-center justify-center mb-8">
            <div className="w-14 h-14 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-900/50">
              <Settings className="w-7 h-7 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-center text-white mb-2">Admin Panel</h1>
          <p className="text-gray-500 text-center mb-8">Sign in to manage settings</p>
          <form onSubmit={handleLogin} className="bg-gray-900 border border-gray-800 rounded-2xl p-8 space-y-5">
            {loginError && (
              <div className="bg-red-900/30 border border-red-700 text-red-300 rounded-lg px-4 py-3 text-sm">
                {loginError}
              </div>
            )}
            <div>
              <label className="block text-gray-400 text-sm mb-1.5">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500 transition-colors"
                placeholder="admin"
                required
              />
            </div>
            <div>
              <label className="block text-gray-400 text-sm mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 pr-11 text-white focus:outline-none focus:border-emerald-500 transition-colors"
                  placeholder="admin"
                  required
                />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors">
              <LogIn className="w-4 h-4" /> Sign In
            </button>
          </form>
          <Link href="/" className="flex items-center justify-center gap-1 mt-4 text-gray-600 hover:text-gray-400 text-sm transition-colors">
            <ArrowLeft className="w-3 h-3" /> Back to Home
          </Link>
        </div>
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-gray-600 hover:text-gray-400 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-2xl font-bold text-white">Admin Panel</h1>
        </div>
        <button onClick={handleSave} disabled={saving}
          className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold px-5 py-2 rounded-lg flex items-center gap-2 transition-colors">
          {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {saved ? "Saved!" : saving ? "Saving..." : "Save Settings"}
        </button>
      </div>

      {error && (
        <div className="bg-red-900/30 border border-red-700 text-red-300 rounded-lg px-4 py-3 text-sm mb-6">{error}</div>
      )}

      <div className="space-y-6">
        {/* API Key */}
        <section className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Key className="w-5 h-5 text-emerald-400" />
            <h2 className="text-white font-semibold text-lg">OpenRouter API Key</h2>
          </div>
          <div className="relative">
            <input
              type={showKey ? "text" : "password"}
              value={settings.apiKey}
              onChange={(e) => setSettings({ ...settings, apiKey: e.target.value })}
              placeholder="sk-or-v1-..."
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 pr-12 text-white font-mono text-sm focus:outline-none focus:border-emerald-500 transition-colors"
            />
            <button type="button" onClick={() => setShowKey(!showKey)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
              {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-gray-600 text-xs mt-2">Get your API key from <a href="https://openrouter.ai/keys" target="_blank" rel="noreferrer" className="text-emerald-500 hover:underline">openrouter.ai/keys</a></p>
        </section>

        {/* Model Selection */}
        <section className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Cpu className="w-5 h-5 text-indigo-400" />
            <h2 className="text-white font-semibold text-lg">AI Model</h2>
          </div>
          <select
            value={settings.model}
            onChange={(e) => setSettings({ ...settings, model: e.target.value })}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
          >
            {settings.models.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
          <p className="text-gray-600 text-xs mt-2">Currently active: <span className="text-indigo-400">{settings.model}</span></p>

          <div className="mt-4 border-t border-gray-800 pt-4">
            <p className="text-gray-400 text-sm mb-3 font-medium">Manage Model List</p>
            <div className="space-y-2 mb-3 max-h-48 overflow-y-auto">
              {settings.models.map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-2 bg-gray-800 rounded-lg px-3 py-2">
                  <div className="min-w-0">
                    <p className="text-white text-sm truncate">{m.name}</p>
                    <p className="text-gray-500 text-xs truncate font-mono">{m.id}</p>
                  </div>
                  <button onClick={() => removeModel(m.id)}
                    className="text-gray-600 hover:text-red-400 transition-colors flex-shrink-0">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={newModelId} onChange={(e) => setNewModelId(e.target.value)}
                placeholder="openai/gpt-4o-mini" className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 font-mono" />
              <input value={newModelName} onChange={(e) => setNewModelName(e.target.value)}
                placeholder="Display name" className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500" />
              <button onClick={addModel}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-2 rounded-lg transition-colors">
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Level */}
        <section className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <GraduationCap className="w-5 h-5 text-violet-400" />
            <h2 className="text-white font-semibold text-lg">Student Level</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {LEVELS.map((lvl) => {
              const active = settings.level === lvl.id;
              const colors: Record<string, string> = {
                emerald: active ? "border-emerald-500 bg-emerald-900/30" : "border-gray-700 hover:border-emerald-700",
                yellow: active ? "border-yellow-500 bg-yellow-900/30" : "border-gray-700 hover:border-yellow-700",
                red: active ? "border-red-500 bg-red-900/30" : "border-gray-700 hover:border-red-700",
              };
              const dotColors: Record<string, string> = { emerald: "bg-emerald-500", yellow: "bg-yellow-500", red: "bg-red-500" };
              return (
                <button key={lvl.id} onClick={() => setSettings({ ...settings, level: lvl.id })}
                  className={`border rounded-xl p-4 text-left transition-all ${colors[lvl.color]}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <div className={`w-2 h-2 rounded-full ${active ? dotColors[lvl.color] : "bg-gray-600"}`} />
                    <span className={`font-semibold text-sm ${active ? "text-white" : "text-gray-400"}`}>{lvl.label}</span>
                  </div>
                  <p className="text-gray-500 text-xs ml-4">{lvl.desc}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* System Prompt */}
        <section className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <MessageSquareDiff className="w-5 h-5 text-orange-400" />
            <h2 className="text-white font-semibold text-lg">System Prompt</h2>
          </div>
          <textarea
            value={settings.systemPrompt}
            onChange={(e) => setSettings({ ...settings, systemPrompt: e.target.value })}
            rows={6}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white text-sm resize-y focus:outline-none focus:border-orange-500 transition-colors leading-relaxed"
            placeholder="Enter a custom system prompt for the AI..."
          />
          <p className="text-gray-600 text-xs mt-2">This defines how the AI assistant behaves. The student level instruction is appended automatically.</p>
        </section>
      </div>

      <div className="mt-8 flex justify-end">
        <button onClick={handleSave} disabled={saving}
          className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold px-8 py-3 rounded-xl flex items-center gap-2 transition-colors">
          {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {saved ? "Settings Saved!" : saving ? "Saving..." : "Save All Settings"}
        </button>
      </div>
    </div>
  );
}
