"use client";

import { useMemo, useRef, useState } from "react";
import { Activity, CalendarDays, Check, ChevronDown, CircleAlert, Clock3, Eye, Link2, LoaderCircle, Plus, Send, UploadCloud, Video, X } from "lucide-react";

type Platform = "YouTube" | "TikTok" | "Snapchat";
const platforms: Platform[] = ["YouTube", "TikTok", "Snapchat"];
const icon: Record<Platform, string> = { YouTube: "▶", TikTok: "♪", Snapchat: "♟" };

export default function Dashboard() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [selected, setSelected] = useState<Platform[]>(["YouTube", "TikTok"]);
  const [mode, setMode] = useState<"now" | "later">("later");
  const [notice, setNotice] = useState("");
  const [modal, setModal] = useState<Platform | null>(null);
  const [dragging, setDragging] = useState(false);
  const picker = useRef<HTMLInputElement>(null);

  const acceptFile = (next: File | undefined) => {
    if (!next) return;
    if (!next.type.startsWith("video/")) { setNotice("Bitte wähle eine Videodatei aus."); return; }
    if (next.size > 2_000_000_000) { setNotice("Die Datei ist größer als das aktuell konfigurierte Limit von 2 GB."); return; }
    if (preview) URL.revokeObjectURL(preview);
    setFile(next); setPreview(URL.createObjectURL(next)); setNotice("");
  };
  const removeVideo = () => { if (preview) URL.revokeObjectURL(preview); setPreview(""); setFile(null); };
  const addTag = () => {
    const tag = tagInput.trim().replace(/^#+/, "").toLowerCase();
    if (tag && !hashtags.includes(tag)) setHashtags([...hashtags, tag]);
    setTagInput("");
  };
  const scheduledLabel = useMemo(() => mode === "now" ? "Sofort nach Freigabe" : "Termin nach Verbindung der Konten", [mode]);
  const submit = () => {
    if (!file) return setNotice("Lade zuerst ein Video hoch.");
    if (!title.trim()) return setNotice("Bitte gib einen Videotitel ein.");
    if (!selected.length) return setNotice("Wähle mindestens eine Plattform aus.");
    setNotice("Der sichere Upload- und Veröffentlichungsdienst benötigt noch Server-, Speicher- und Plattform-Zugangsdaten. Es wurde nichts veröffentlicht oder als geplant gespeichert.");
  };

  return <main className="min-h-screen p-4 md:p-6 xl:h-screen xl:overflow-hidden">
    <header className="mx-auto mb-5 flex max-w-[1700px] items-center justify-between">
      <div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-violet-600 shadow-glow"><Video size={24}/></div><div><div className="text-xl font-bold">SocialHub <span className="text-violet-400">Studio</span></div><div className="mt-0.5 flex items-center gap-2 text-xs text-emerald-400"><span className="h-2 w-2 rounded-full bg-emerald-400"/>Bereit</div></div></div>
      <button onClick={() => setNotice("Die Benutzeranmeldung ist noch nicht eingerichtet. Konfiguriere zunächst sichere Authentifizierung.")} className="flex items-center gap-2 rounded-full border border-white/10 bg-panel px-3 py-2 text-sm"><span className="grid h-8 w-8 place-items-center rounded-full bg-violet-600">U</span> Dein Profil <ChevronDown size={15}/></button>
    </header>
    <div className="mx-auto max-w-[1700px]">
      <section className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[{label:"Verbundene Accounts",value:"0 / 3",color:"text-violet-400",icon:<Link2/>},{label:"Geplante Beiträge",value:"0",color:"text-blue-400",icon:<CalendarDays/>},{label:"Erfolgreich veröffentlicht",value:"0",color:"text-emerald-400",icon:<Check/>},{label:"Fehlgeschlagen",value:"0",color:"text-rose-400",icon:<CircleAlert/>}].map(s=><article key={s.label} className="flex items-center gap-4 rounded-2xl border border-white/[.07] bg-panel p-4"><span className={`${s.color} grid h-11 w-11 place-items-center rounded-xl bg-white/[.04]`}>{s.icon}</span><div><div className="text-xs text-slate-400">{s.label}</div><div className="mt-1 text-2xl font-bold">{s.value}</div></div></article>)}
      </section>
      {notice && <div role="status" className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-sm text-amber-100"><span>{notice}</span><button aria-label="Meldung schließen" onClick={()=>setNotice("")}><X size={16}/></button></div>}
      <section className="grid gap-4 xl:h-[calc(100vh-235px)] xl:grid-cols-[.95fr_1.12fr_.9fr]">
        <article className="min-h-0 rounded-2xl border border-white/[.07] bg-panel p-5"><div className="mb-4 flex items-center justify-between border-b border-white/[.08] pb-4"><h2 className="font-semibold">Deine Social-Media-Konten</h2><button onClick={()=>setModal("YouTube")} className="rounded-lg p-2 text-slate-400 hover:bg-white/5" aria-label="Konto verbinden"><Plus size={19}/></button></div>
          <div className="space-y-3">{platforms.map(p=><div key={p} className="rounded-xl border border-white/[.07] bg-black/10 p-4"><div className="flex items-center justify-between"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white/5 text-lg">{icon[p]}</span><div><div className="font-medium">{p}</div><div className="text-xs text-slate-500">Nicht verbunden</div></div></div><span className="rounded-full bg-amber-400/10 px-2.5 py-1 text-xs text-amber-300">Inaktiv</span></div><button onClick={()=>setModal(p)} className="mt-3 w-full rounded-lg border border-violet-400/30 py-2 text-sm text-violet-300 hover:bg-violet-500/10">Account verbinden</button></div>)}</div>
          <div className="mt-4 rounded-xl border border-white/[.06] p-3 text-xs leading-5 text-slate-400">Verbindungen werden erst als aktiv angezeigt, wenn OAuth abgeschlossen und vom jeweiligen Anbieter bestätigt wurde.</div>
        </article>
        <article className="min-h-0 overflow-y-auto rounded-2xl border border-white/[.07] bg-panel p-5"><h2 className="mb-4 flex items-center gap-2 font-semibold"><Video className="text-violet-400" size={19}/>Neuen Beitrag erstellen</h2>
          <div onDragOver={e=>{e.preventDefault();setDragging(true)}} onDragLeave={()=>setDragging(false)} onDrop={e=>{e.preventDefault();setDragging(false);acceptFile(e.dataTransfer.files[0])}} className={`rounded-xl border border-dashed p-4 text-center ${dragging?"border-violet-400 bg-violet-500/10":"border-white/20 bg-black/10"}`}>
            <input ref={picker} type="file" accept="video/*" className="hidden" onChange={e=>acceptFile(e.target.files?.[0])}/>
            {preview ? <div className="space-y-2"><video src={preview} controls className="mx-auto max-h-48 w-full rounded-lg bg-black"/><div className="flex items-center justify-between gap-2 text-xs"><span className="truncate text-emerald-300">{file?.name} · {((file?.size||0)/1024/1024).toFixed(1)} MB</span><button onClick={removeVideo} className="text-rose-300">Entfernen</button></div></div> : <><UploadCloud className="mx-auto mb-2 text-violet-400" size={34}/><p className="text-sm">Video hier ablegen</p><p className="mb-3 text-xs text-slate-400">oder per Drag & Drop hinzufügen</p><button onClick={()=>picker.current?.click()} className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium hover:bg-violet-500">Datei auswählen</button></>}
          </div>
          <label className="mt-4 block text-xs text-slate-300">Videotitel<input value={title} onChange={e=>setTitle(e.target.value)} maxLength={100} placeholder="Mein neues Video" className="mt-1 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm outline-none focus:border-violet-500"/><span className="float-right text-slate-500">{title.length}/100</span></label>
          <label className="mt-4 block text-xs text-slate-300">Beschreibung<textarea value={description} onChange={e=>setDescription(e.target.value)} maxLength={5000} rows={3} placeholder="Beschreibe dein Video …" className="mt-1 w-full resize-y rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm outline-none focus:border-violet-500"/><span className="float-right text-slate-500">{description.length}/5000</span></label>
          <div className="mt-4 text-xs text-slate-300">Hashtags</div><div className="mt-1 flex gap-2"><input value={tagInput} onChange={e=>setTagInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&(e.preventDefault(),addTag())} placeholder="#hashtag hinzufügen" className="min-w-0 flex-1 rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm outline-none focus:border-violet-500"/><button onClick={addTag} className="rounded-lg border border-white/10 px-3 text-sm">Hinzufügen</button></div><div className="mt-2 flex flex-wrap gap-2">{hashtags.map(tag=><button key={tag} onClick={()=>setHashtags(hashtags.filter(t=>t!==tag))} className="rounded-full bg-white/10 px-3 py-1 text-xs">#{tag} ×</button>)}</div>
        </article>
        <article className="min-h-0 overflow-y-auto rounded-2xl border border-white/[.07] bg-panel p-5"><h2 className="mb-4 flex items-center gap-2 font-semibold"><CalendarDays className="text-violet-400" size={19}/>Veröffentlichungsplanung</h2>
          <div className="grid grid-cols-2 gap-2"><button onClick={()=>setMode("now")} className={`rounded-xl p-3 text-sm ${mode==="now"?"bg-violet-600":"bg-black/20 text-slate-300"}`}><Send className="mx-auto mb-1" size={18}/>Sofort</button><button onClick={()=>setMode("later")} className={`rounded-xl p-3 text-sm ${mode==="later"?"bg-violet-600":"bg-black/20 text-slate-300"}`}><Clock3 className="mx-auto mb-1" size={18}/>Später</button></div>
          {mode==="later"&&<div className="mt-3 space-y-2"><input type="date" className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm"/><input type="time" className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm"/><p className="text-xs text-slate-500">Zeitzone: {Intl.DateTimeFormat().resolvedOptions().timeZone}</p></div>}
          <div className="mt-5"><div className="mb-2 text-sm font-medium">Plattformen auswählen</div><div className="space-y-2">{platforms.map(p=><button key={p} onClick={()=>setSelected(selected.includes(p)?selected.filter(x=>x!==p):[...selected,p])} className={`flex w-full items-center justify-between rounded-xl border p-3 text-sm ${selected.includes(p)?"border-violet-500/60 bg-violet-500/10":"border-white/[.08] bg-black/10"}`}><span className="flex items-center gap-3"><span>{icon[p]}</span>{p}</span><span className={`grid h-5 w-5 place-items-center rounded-full border ${selected.includes(p)?"border-violet-400 bg-violet-600":"border-white/20"}`}>{selected.includes(p)&&<Check size={13}/>}</span></button>)}</div></div>
          <button onClick={submit} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-700 to-indigo-500 p-3 font-semibold shadow-glow"><Send size={17}/>Beitrag planen</button><p className="mt-3 text-center text-xs text-slate-500">{scheduledLabel}. Die Veröffentlichung erfordert verbundene Konten.</p>
          <div className="mt-6 border-t border-white/[.08] pt-4"><h3 className="mb-3 flex items-center gap-2 text-sm font-medium"><Eye size={16}/>Live-Vorschau</h3>{selected.length?selected.map(p=><div key={p} className="mb-2 rounded-xl bg-black/20 p-3"><div className="mb-2 text-xs text-slate-400">{p}</div><div className="font-medium">{title||"Dein Videotitel"}</div><p className="mt-1 line-clamp-2 text-xs text-slate-400">{description||"Deine Beschreibung"} {hashtags.map(t=>`#${t}`).join(" ")}</p></div>):<p className="text-xs text-slate-500">Wähle eine Plattform für die Vorschau.</p>}</div>
        </article>
      </section>
      <section className="mt-4 rounded-2xl border border-white/[.07] bg-panel p-4"><div className="flex items-center gap-2 text-sm font-semibold"><Activity size={17} className="text-violet-400"/>Deine geplanten Beiträge</div><p className="mt-3 text-sm text-slate-500">Noch keine Beiträge gespeichert. Geplante Inhalte erscheinen hier nach Einrichtung von Datenbank, Anmeldung und sicherem Speicher.</p></section>
    </div>
    {modal&&<div role="dialog" aria-modal="true" className="fixed inset-0 z-10 grid place-items-center bg-black/70 p-4"><div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#191923] p-6 shadow-2xl"><div className="flex items-center justify-between"><h2 className="text-lg font-semibold">{modal} verbinden</h2><button onClick={()=>setModal(null)} aria-label="Schließen"><X size={19}/></button></div><p className="mt-3 text-sm leading-6 text-slate-300">Die offizielle OAuth-Verbindung ist noch nicht konfiguriert. Für eine echte Verbindung sind eine registrierte Entwickler-App, serverseitige Zugangsdaten und ggf. eine Freigabe der Plattform erforderlich. Es wurden keine Zugangsdaten oder Fake-Verbindungen angelegt.</p><div className="mt-4 rounded-lg bg-black/20 p-3 text-xs text-slate-400">{modal==="Snapchat"?"Snapchat-Veröffentlichungen hängen von den verfügbaren Snap-APIs und Berechtigungen ab; andernfalls wird eine manuelle Veröffentlichung ausgewiesen.":`Für ${modal} werden OAuth-Client-ID, Client-Secret, Redirect-URL und beantragte API-Berechtigungen benötigt.`}</div><button onClick={()=>setModal(null)} className="mt-5 w-full rounded-lg bg-violet-600 py-2 text-sm">Verstanden</button></div></div>}
  </main>;
}
