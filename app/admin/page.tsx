"use client";
import { useState, useEffect } from "react";
import {
  Settings, Key, Cpu, GraduationCap, MessageSquareDiff,
  Plus, Trash2, Save, LogIn, Eye, EyeOff, ArrowLeft, Check, GitBranch, PlayCircle,
} from "lucide-react";
import Link from "next/link";

interface ModelOption { id: string; name: string; }
interface AppSettings {
  apiKey: string;
  githubToken: string;
  youtubeApiKey: string;
  model: string;
  level: string;
  systemPrompt: string;
  models: ModelOption[];
}

const LEVELS = [
  { id: "beginner", label: "مبتدی", labelEn: "Beginner", desc: "توضیح ساده + مثال زیاد", color: "emerald" },
  { id: "intermediate", label: "متوسط", labelEn: "Intermediate", desc: "تئوری + عملی متوازن", color: "yellow" },
  { id: "advanced", label: "پیشرفته", labelEn: "Advanced", desc: "جزئیات فنی عمیق", color: "red" },
];

function SecretInput({ value, onChange, placeholder, className = "" }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 pr-12 text-white font-mono text-sm focus:outline-none focus:border-indigo-500 transition-colors ${className}`} />
      <button type="button" onClick={() => setShow(!show)}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);

  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [newModelId, setNewModelId] = useState("");
  const [newModelName, setNewModelName] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (sessionStorage.getItem("admin_token") === "admin:admin") setAuthed(true);
  }, []);

  useEffect(() => { if (authed) fetchSettings(); }, [authed]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault(); setLoginError("");
    const res = await fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) });
    if (res.ok) { const d = await res.json(); sessionStorage.setItem("admin_token", d.token); setAuthed(true); }
    else setLoginError("نام کاربری یا رمز اشتباه است.");
  }

  async function fetchSettings() {
    const res = await fetch("/api/admin/settings", { headers: { "x-admin-auth": "admin:admin" } });
    if (res.ok) setSettings(await res.json());
  }

  async function handleSave() {
    if (!settings) return;
    setSaving(true); setError("");
    try {
      const res = await fetch("/api/admin/settings", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-auth": "admin:admin" }, body: JSON.stringify(settings) });
      if (res.ok) { setSaved(true); setTimeout(() => setSaved(false), 2500); }
      else setError("ذخیره ناموفق بود.");
    } finally { setSaving(false); }
  }

  function addModel() {
    if (!newModelId.trim() || !newModelName.trim() || !settings) return;
    setSettings({ ...settings, models: [...settings.models, { id: newModelId.trim(), name: newModelName.trim() }] });
    setNewModelId(""); setNewModelName("");
  }

  // ─── Login screen ─────────────────────────────────────────────────────────
  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="flex justify-center mb-8">
            <div className="w-14 h-14 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-900/50">
              <Settings className="w-7 h-7 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-center text-white mb-2">پنل ادمین</h1>
          <p className="text-gray-500 text-center mb-8">برای مدیریت تنظیمات وارد شوید</p>
          <form onSubmit={handleLogin} className="bg-gray-900 border border-gray-800 rounded-2xl p-8 space-y-5">
            {loginError && <div className="bg-red-900/30 border border-red-700 text-red-300 rounded-lg px-4 py-3 text-sm">{loginError}</div>}
            <div>
              <label className="block text-gray-400 text-sm mb-1.5">نام کاربری</label>
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500 transition-colors"
                placeholder="admin" required />
            </div>
            <div>
              <label className="block text-gray-400 text-sm mb-1.5">رمز عبور</label>
              <div className="relative">
                <input type={showPw ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 pr-11 text-white focus:outline-none focus:border-emerald-500 transition-colors"
                  placeholder="admin" required />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors">
              <LogIn className="w-4 h-4" /> ورود
            </button>
          </form>
          <Link href="/" className="flex items-center justify-center gap-1 mt-4 text-gray-600 hover:text-gray-400 text-sm transition-colors">
            <ArrowLeft className="w-3 h-3" /> بازگشت
          </Link>
        </div>
      </div>
    );
  }

  if (!settings) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full" />
    </div>
  );

  // ─── Main panel ───────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen px-4 py-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-gray-600 hover:text-gray-400 transition-colors"><ArrowLeft className="w-5 h-5" /></Link>
          <h1 className="text-2xl font-bold text-white">پنل ادمین</h1>
        </div>
        <button onClick={handleSave} disabled={saving}
          className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold px-5 py-2 rounded-lg flex items-center gap-2 transition-colors">
          {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {saved ? "ذخیره شد!" : saving ? "در حال ذخیره..." : "ذخیره"}
        </button>
      </div>

      {error && <div className="bg-red-900/30 border border-red-700 text-red-300 rounded-lg px-4 py-3 text-sm mb-6">{error}</div>}

      <div className="space-y-5">

        {/* ── Avval AI API Key ── */}
        <section className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-1">
            <Key className="w-5 h-5 text-emerald-400" />
            <h2 className="text-white font-semibold text-lg">کلید API اوال هوش</h2>
          </div>
          <p className="text-gray-600 text-xs mb-3">دریافت از <a href="https://www.avalai.ir" target="_blank" rel="noreferrer" className="text-emerald-500 hover:underline">avalai.ir</a> &nbsp;→&nbsp; داشبورد &nbsp;→&nbsp; API Keys</p>
          <SecretInput value={settings.apiKey} onChange={(v) => setSettings({ ...settings, apiKey: v })} placeholder="sk-..." />
        </section>

        {/* ── GitHub Token ── */}
        <section className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-1">
            <GitBranch className="w-5 h-5 text-gray-400" />
            <h2 className="text-white font-semibold text-lg">GitHub Token</h2>
            <span className="text-gray-600 text-xs">(اختیاری)</span>
          </div>
          <p className="text-gray-600 text-xs mb-3">برای بررسی ریپوهای خصوصی و افزایش rate limit. از <a href="https://github.com/settings/tokens" target="_blank" rel="noreferrer" className="text-gray-500 hover:underline">github.com/settings/tokens</a> بسازید.</p>
          <SecretInput value={settings.githubToken} onChange={(v) => setSettings({ ...settings, githubToken: v })} placeholder="ghp_..." />
        </section>

        {/* ── YouTube API Key ── */}
        <section className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-1">
            <PlayCircle className="w-5 h-5 text-red-400" />
            <h2 className="text-white font-semibold text-lg">YouTube Data API Key</h2>
            <span className="text-gray-600 text-xs">(اختیاری — امتیاز +5)</span>
          </div>
          <p className="text-gray-600 text-xs mb-3">از <a href="https://console.cloud.google.com" target="_blank" rel="noreferrer" className="text-red-500/70 hover:underline">Google Cloud Console</a> → APIs → YouTube Data API v3 فعال کنید.</p>
          <SecretInput value={settings.youtubeApiKey} onChange={(v) => setSettings({ ...settings, youtubeApiKey: v })} placeholder="AIza..." />
        </section>

        {/* ── Model ── */}
        <section className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Cpu className="w-5 h-5 text-indigo-400" />
            <h2 className="text-white font-semibold text-lg">مدل AI</h2>
          </div>
          <select value={settings.model} onChange={(e) => setSettings({ ...settings, model: e.target.value })}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors mb-2">
            {settings.models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <p className="text-gray-600 text-xs mb-4">انتخاب فعلی: <span className="text-indigo-400">{settings.model}</span></p>

          <div className="border-t border-gray-800 pt-4">
            <p className="text-gray-400 text-sm font-medium mb-2">مدیریت لیست مدل‌ها</p>
            <div className="space-y-1.5 mb-3 max-h-40 overflow-y-auto">
              {settings.models.map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-2 bg-gray-800 rounded-lg px-3 py-1.5">
                  <div className="min-w-0">
                    <p className="text-white text-xs truncate">{m.name}</p>
                    <p className="text-gray-500 text-xs truncate font-mono">{m.id}</p>
                  </div>
                  <button onClick={() => setSettings({ ...settings, models: settings.models.filter((x) => x.id !== m.id) })}
                    className="text-gray-600 hover:text-red-400 transition-colors flex-shrink-0"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={newModelId} onChange={(e) => setNewModelId(e.target.value)} placeholder="model-id"
                className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-indigo-500 font-mono" />
              <input value={newModelName} onChange={(e) => setNewModelName(e.target.value)} placeholder="نام نمایشی"
                className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-indigo-500" />
              <button onClick={addModel} className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-2 rounded-lg transition-colors"><Plus className="w-4 h-4" /></button>
            </div>
          </div>
        </section>

        {/* ── Level ── */}
        <section className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <GraduationCap className="w-5 h-5 text-violet-400" />
            <h2 className="text-white font-semibold text-lg">سطح دانشجو</h2>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {LEVELS.map((lvl) => {
              const active = settings.level === lvl.id;
              const borderMap: Record<string, string> = {
                emerald: active ? "border-emerald-500 bg-emerald-900/30" : "border-gray-700 hover:border-emerald-700",
                yellow: active ? "border-yellow-500 bg-yellow-900/30" : "border-gray-700 hover:border-yellow-700",
                red: active ? "border-red-500 bg-red-900/30" : "border-gray-700 hover:border-red-700",
              };
              const dotMap: Record<string, string> = { emerald: "bg-emerald-500", yellow: "bg-yellow-500", red: "bg-red-500" };
              return (
                <button key={lvl.id} onClick={() => setSettings({ ...settings, level: lvl.id })}
                  className={`border rounded-xl p-4 text-left transition-all ${borderMap[lvl.color]}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <div className={`w-2 h-2 rounded-full ${active ? dotMap[lvl.color] : "bg-gray-600"}`} />
                    <span className={`font-semibold text-sm ${active ? "text-white" : "text-gray-400"}`}>{lvl.label}</span>
                  </div>
                  <p className="text-gray-500 text-xs ml-4">{lvl.desc}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* ── System Prompt ── */}
        <section className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <MessageSquareDiff className="w-5 h-5 text-orange-400" />
            <h2 className="text-white font-semibold text-lg">System Prompt</h2>
          </div>
          <textarea value={settings.systemPrompt} onChange={(e) => setSettings({ ...settings, systemPrompt: e.target.value })}
            rows={5} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white text-sm resize-y focus:outline-none focus:border-orange-500 transition-colors leading-relaxed" />
          <p className="text-gray-600 text-xs mt-2">شخصیت و رفتار AI رو اینجا تنظیم کنید. سطح دانشجو بصورت خودکار اضافه میشه.</p>
        </section>
      </div>

      <div className="mt-6 flex justify-end">
        <button onClick={handleSave} disabled={saving}
          className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold px-8 py-3 rounded-xl flex items-center gap-2 transition-colors">
          {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {saved ? "ذخیره شد!" : saving ? "در حال ذخیره..." : "ذخیره همه تنظیمات"}
        </button>
      </div>
    </div>
  );
}
