"use client";

import { ChangeEvent, DragEvent, useMemo, useRef, useState } from "react";
import {
  Activity, Bell, CalendarDays, Check, ChevronDown, CircleAlert, Clock3,
  Eye, ExternalLink, Link2, Pencil, Plus, Send, Settings2, Trash2,
  UploadCloud, Video, X, XCircle,
} from "lucide-react";

type Platform = "YouTube" | "TikTok" | "Snapchat";
type ScheduleMode = "now" | "later" | "custom";
const platforms: Platform[] = ["YouTube", "TikTok", "Snapchat"];
const platformMark: Record<Platform, string> = { YouTube: "▶", TikTok: "♪", Snapchat: "👻" };

function Panel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`glass-panel min-w-0 rounded-2xl p-4 md:p-5 ${className}`}>{children}</section>;
}

export default function Dashboard() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [duration, setDuration] = useState(0);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [tagDraft, setTagDraft] = useState("");
  const [selected, setSelected] = useState<Platform[]>(["YouTube", "TikTok"]);
  const [mode, setMode] = useState<ScheduleMode>("later");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notice, setNotice] = useState("");
  const [dialog, setDialog] = useState<Platform | "confirm" | "settings" | "notifications" | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addVideo = (next?: File) => {
    if (!next) return;
    if (!next.type.startsWith("video/")) return setNotice("Diese Datei wird nicht als Video erkannt. Bitte wähle eine Videodatei.");
    if (next.size > 2_000_000_000) return setNotice("Die Datei ist größer als das derzeitige UI-Limit von 2 GB.");
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(next);
    setPreviewUrl(URL.createObjectURL(next));
    setDuration(0);
    setNotice("");
  };
  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => addVideo(event.target.files?.[0]);
  const onDrop = (event: DragEvent<HTMLDivElement>) => { event.preventDefault(); setDragging(false); addVideo(event.dataTransfer.files[0]); };
  const removeVideo = () => { if (previewUrl) URL.revokeObjectURL(previewUrl); setFile(null); setPreviewUrl(""); setDuration(0); };
  const addTag = () => {
    const tag = tagDraft.trim().replace(/^#+/, "").toLocaleLowerCase();
    if (tag && !hashtags.includes(tag)) setHashtags(current => [...current, tag]);
    setTagDraft("");
  };
  const togglePlatform = (platform: Platform) => setSelected(current => current.includes(platform) ? current.filter(item => item !== platform) : [...current, platform]);
  const durationLabel = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
  const fileSize = file ? file.size < 1024 ** 2 ? `${(file.size / 1024).toFixed(0)} KB` : `${(file.size / 1024 ** 2).toFixed(1)} MB` : "";
  const localZone = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone, []);
  const scheduledLabel = mode === "now" ? "Sofort nach Bestätigung" : date && time ? `${date} · ${time}` : "Datum und Uhrzeit auswählen";

  const requestSchedule = () => {
    if (!file) return setNotice("Bitte wähle zuerst ein Video aus.");
    if (!title.trim()) return setNotice("Bitte gib einen Titel für deinen Beitrag ein.");
    if (!selected.length) return setNotice("Wähle mindestens eine Plattform aus.");
    if (mode !== "now" && (!date || !time)) return setNotice("Bitte wähle ein Datum und eine Uhrzeit für die Planung.");
    if (mode !== "now" && new Date(`${date}T${time}`) <= new Date()) return setNotice("Der gewählte Termin muss in der Zukunft liegen.");
    setNotice("");
    setDialog("confirm");
  };
  const confirmSchedule = () => {
    setDialog(null);
    setNotice("Deine Angaben sind bereit. Beiträge werden erst gespeichert oder veröffentlicht, wenn Anmeldung, Datenbank, privater Videospeicher und offizielle Plattform-Integrationen eingerichtet sind. Es wurde nichts veröffentlicht.");
  };

  return <main className="dashboard-shell min-h-screen px-4 py-4 md:px-6 md:py-5 xl:h-screen xl:overflow-hidden">
    <div className="mx-auto max-w-[1740px]">
      <header className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="brand-mark"><Video size={24} strokeWidth={2.5}/></div>
          <div><div className="text-xl font-bold tracking-tight">SocialHub <span className="text-violet-400">Studio</span></div><div className="mt-0.5 flex items-center gap-2 text-xs text-emerald-400"><span className="status-dot"/>System bereit</div></div>
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
          <button className="icon-button" aria-label="Benachrichtigungen" onClick={() => setDialog("notifications")}><Bell size={17}/></button>
          <button className="icon-button" aria-label="Einstellungen" onClick={() => setDialog("settings")}><Settings2 size={17}/></button>
          <button onClick={() => setDialog("settings")} className="profile-chip"><span className="profile-avatar">M</span><span className="hidden text-left sm:block"><span className="block text-xs font-medium text-white">Mein Profil</span><span className="block text-[10px] text-slate-400">Einstellungen</span></span><ChevronDown size={14} className="text-slate-400"/></button>
        </div>
      </header>

      {notice && <div role="status" className="mb-3 flex items-start justify-between gap-3 rounded-xl border border-amber-400/20 bg-amber-400/[.08] px-4 py-3 text-sm text-amber-100"><span>{notice}</span><button aria-label="Meldung schließen" onClick={() => setNotice("")}><X size={16}/></button></div>}

      <section className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { label: "Verbundene Accounts", value: "0 / 3", icon: <Link2/>, tone: "violet", trend: "accounts" },
          { label: "Geplante Beiträge", value: "0", icon: <CalendarDays/>, tone: "blue", trend: "schedule" },
          { label: "Erfolgreich veröffentlicht", value: "0", icon: <Check/>, tone: "green", trend: "success" },
          { label: "Fehlgeschlagen", value: "0", icon: <CircleAlert/>, tone: "red", trend: "failed" },
        ].map(stat => <article key={stat.label} className="stat-card"><span className={`stat-icon ${stat.tone}`}>{stat.icon}</span><div className="min-w-0"><div className="truncate text-xs text-slate-400">{stat.label}</div><div className="mt-1 text-2xl font-bold leading-none">{stat.value}</div></div><div className={`sparkline ${stat.trend}`} aria-hidden="true"><i/><i/><i/><i/><i/><i/></div></article>)}
      </section>

      <section className="main-grid">
        <Panel className="accounts-panel"><div className="panel-heading"><h2><Link2 size={19}/>Deine Social-Media-Konten</h2><button className="small-icon-button" aria-label="Account hinzufügen" onClick={() => setDialog("YouTube")}><Plus size={19}/></button></div>
          <div className="account-list">{platforms.map(platform => <div className="account-row" key={platform}><div className={`platform-logo ${platform.toLowerCase()}`}>{platformMark[platform]}</div><div className="account-meta"><div className="font-semibold">{platform}</div><div className="text-xs text-slate-400">Nicht verbunden</div>{platform === "Snapchat" && <div className="mt-1 text-[10px] text-slate-500">Manuelle Veröffentlichung ggf. erforderlich</div>}</div><span className="disconnected-badge">Nicht verbunden</span><button className="connect-button" onClick={() => setDialog(platform)}>Verbinden</button></div>)}</div>
          <p className="mt-auto border-t border-white/[.07] pt-3 text-[11px] leading-5 text-slate-500">Konten werden erst nach erfolgreicher offizieller OAuth-Anmeldung als verbunden angezeigt.</p>
        </Panel>

        <Panel className="editor-panel"><div className="panel-heading mb-3"><h2><Video size={19}/>Neuen Beitrag erstellen</h2></div>
          <div onDragOver={event => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={onDrop} className={`upload-zone ${dragging ? "dragging" : ""}`}>
            <input ref={inputRef} type="file" accept="video/mp4,video/quicktime,video/webm,video/*" className="hidden" onChange={onFileChange}/>
            {previewUrl ? <div className="flex min-h-[145px] items-center gap-4 text-left"><video src={previewUrl} controls playsInline onLoadedMetadata={event => setDuration(event.currentTarget.duration || 0)} className="video-preview"/><div className="min-w-0 flex-1"><p className="flex items-center gap-2 text-sm font-semibold text-emerald-400"><Check size={15}/>Video bereit</p><p className="mt-1 truncate text-xs text-slate-400">{fileSize} · {file?.type.split("/")[1]?.toUpperCase() || "VIDEO"}{duration ? ` · ${durationLabel(duration)}` : ""}</p><button onClick={removeVideo} className="mt-3 inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs hover:bg-white/5"><Trash2 size={14}/>Video entfernen</button><button onClick={() => inputRef.current?.click()} className="ml-2 inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs hover:bg-white/5"><UploadCloud size={14}/>Ersetzen</button></div></div> : <><UploadCloud className="mx-auto mb-2 text-violet-400" size={38}/><p className="text-sm font-medium">Video hier hochladen</p><p className="mt-1 text-xs text-slate-400">oder per Drag &amp; Drop hinzufügen</p><button onClick={() => inputRef.current?.click()} className="primary-small mt-3"><UploadCloud size={15}/>Datei auswählen</button></>}
          </div>
          <label className="field-label mt-3">Videotitel<input value={title} onChange={event => setTitle(event.target.value)} maxLength={100} placeholder="Mein neues Video 🔥" className="field-input"/><span className="field-count">{title.length}/100</span></label>
          <label className="field-label mt-3">Beschreibung<textarea value={description} onChange={event => setDescription(event.target.value)} maxLength={5000} rows={2} placeholder="Schau dir das an! #viral #foryou" className="field-input resize-none"/><span className="field-count">{description.length}/5000</span></label>
          <div className="mt-3"><div className="field-label mb-1">Hashtags</div><div className="flex min-w-0 flex-wrap items-center gap-1.5"><div className="flex flex-wrap gap-1.5">{hashtags.map(tag => <button key={tag} onClick={() => setHashtags(current => current.filter(value => value !== tag))} className="hashtag-chip">#{tag}<X size={12}/></button>)}</div><div className="flex min-w-[145px] flex-1"><input value={tagDraft} onChange={event => setTagDraft(event.target.value)} onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); addTag(); } }} placeholder="Hashtag hinzufügen…" className="field-input !py-2"/><button onClick={addTag} aria-label="Hashtag hinzufügen" className="small-icon-button ml-1"><Plus size={16}/></button></div></div></div>
        </Panel>

        <Panel className="planner-panel"><div className="panel-heading mb-4"><h2><CalendarDays size={19}/>Veröffentlichungsplanung</h2></div>
          <div className="schedule-modes">{([{ id: "now", label: "Sofort", icon: <Send size={17}/> }, { id: "later", label: "Später", icon: <Clock3 size={17}/> }, { id: "custom", label: "Individuell", icon: <CalendarDays size={17}/> }] as const).map(item => <button key={item.id} onClick={() => setMode(item.id)} className={`mode-button ${mode === item.id ? "active" : ""}`}>{item.icon}<span>{item.label}</span></button>)}</div>
          {mode !== "now" && <div className="mt-3 space-y-2"><label className="schedule-input"><CalendarDays size={16}/><input aria-label="Datum auswählen" type="date" value={date} onChange={event => setDate(event.target.value)}/></label><label className="schedule-input"><Clock3 size={16}/><input aria-label="Uhrzeit auswählen" type="time" value={time} onChange={event => setTime(event.target.value)}/></label><p className="text-[10px] text-slate-500">Lokale Zeitzone: {localZone}</p></div>}
          <div className="mt-4"><h3 className="mb-2 text-sm font-semibold">Plattformen auswählen</h3><div className="platform-select-grid">{platforms.map(platform => <button key={platform} onClick={() => togglePlatform(platform)} aria-pressed={selected.includes(platform)} className={`platform-select ${selected.includes(platform) ? "selected" : ""}`}><span className={`platform-logo mini ${platform.toLowerCase()}`}>{platformMark[platform]}</span><span className="text-xs font-medium">{platform}</span><span className={`selection-check ${selected.includes(platform) ? "checked" : ""}`}>{selected.includes(platform) && <Check size={13}/>}</span></button>)}</div></div>
          <button onClick={requestSchedule} className="schedule-submit"><Send size={17}/>Beitrag planen</button>
          <p className="mt-2 text-center text-[10px] text-slate-500">{scheduledLabel} · Veröffentlichung nur mit bestätigter Verbindung</p>
        </Panel>

        <Panel className="preview-panel"><div className="panel-heading mb-3"><h2><Eye size={19}/>Live-Vorschau</h2><button className="small-icon-button" aria-label="Vorschau-Hinweis" onClick={() => setNotice("Die Vorschau zeigt deine aktuellen Eingaben. Das tatsächliche Erscheinungsbild kann je nach Plattform abweichen.")}><ExternalLink size={16}/></button></div>
          <div className="preview-feed">{(selected.length ? selected : platforms).map(platform => <article className="preview-card" key={platform}><div className="preview-platform"><span className={`platform-logo tiny ${platform.toLowerCase()}`}>{platformMark[platform]}</span>{platform}<span className="preview-dot"/></div>{previewUrl ? <video src={previewUrl} muted playsInline className="preview-media"/> : <div className="preview-placeholder"><Video size={24}/><span>Videovorschau</span></div>}<div className="preview-copy"><p className="truncate text-xs font-semibold">{title || "Dein Videotitel"}</p><p className="mt-1 line-clamp-2 text-[10px] text-slate-400">{description || "Deine Beschreibung"} {hashtags.map(tag => `#${tag}`).join(" ")}</p></div><div className="preview-actions"><span>♡　—</span><span>◉　—</span><span>↗</span></div></article>)}</div>
          <p className="mt-2 text-[10px] leading-4 text-slate-500">Vorschau basiert auf deinen Eingaben; kein Plattform-Upload.</p>
        </Panel>
      </section>

      <Panel className="scheduled-panel mt-4"><div className="panel-heading"><h2><Clock3 size={19}/>Deine geplanten Beiträge</h2><button className="text-xs font-medium text-violet-300" onClick={() => setNotice("Es gibt noch keine gespeicherten Beiträge. Die Datenbank- und Publishing-Dienste sind nicht konfiguriert.")}>Alle anzeigen <span className="ml-1">→</span></button></div><div className="empty-schedule"><CalendarDays size={20}/><span>Noch keine gespeicherten Beiträge. Beiträge werden hier angezeigt, sobald Datenbank und Veröffentlichungsdienste eingerichtet sind.</span></div></Panel>
    </div>

    {dialog && <div role="dialog" aria-modal="true" className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setDialog(null); }}><div className="modal-card"><div className="flex items-center justify-between"><h2 className="text-lg font-semibold">{dialog === "confirm" ? "Beitrag bestätigen" : dialog === "settings" ? "Einstellungen" : dialog === "notifications" ? "Benachrichtigungen" : `${dialog} verbinden`}</h2><button aria-label="Schließen" className="small-icon-button" onClick={() => setDialog(null)}><X size={18}/></button></div>
      {dialog === "confirm" ? <><p className="mt-4 text-sm leading-6 text-slate-300">Du möchtest „{title}“ auf {selected.join(", ")} {mode === "now" ? "sofort" : `am ${scheduledLabel}`} veröffentlichen lassen. Fortfahren?</p><p className="mt-3 rounded-lg bg-amber-400/[.08] p-3 text-xs leading-5 text-amber-100">Die Veröffentlichung wird nicht simuliert: Ohne eingerichtete Datenbank, Benutzeranmeldung, sicheren Speicher und bestätigte Plattformzugänge kann dieser Beitrag noch nicht gespeichert oder gepostet werden.</p><div className="mt-5 flex justify-end gap-2"><button className="secondary-button" onClick={() => setDialog(null)}>Zurück</button><button className="primary-small" onClick={confirmSchedule}>Bestätigen</button></div></> : dialog === "settings" || dialog === "notifications" ? <><p className="mt-4 text-sm leading-6 text-slate-300">{dialog === "settings" ? "Benutzerkonto und Anwendungseinstellungen sind noch nicht verfügbar, da Authentifizierung und persistente Konfiguration nicht eingerichtet sind." : "Du hast derzeit keine Benachrichtigungen. Veröffentlichungsereignisse erscheinen nach Einrichtung des Backend-Workers."}</p><button className="primary-small mt-5 w-full justify-center" onClick={() => setDialog(null)}>Schließen</button></> : <><p className="mt-4 text-sm leading-6 text-slate-300">Eine echte Verbindung benötigt eine registrierte Entwickler-App, serverseitige OAuth-Zugangsdaten und – abhängig von der Plattform – API-Freigaben. Es wurde kein Konto verbunden.</p><div className="mt-3 rounded-lg bg-black/20 p-3 text-xs leading-5 text-slate-400">{dialog === "Snapchat" ? "Automatische Veröffentlichungen sind nur mit tatsächlich freigegebenen Snap-APIs möglich. Andernfalls ist eine manuelle Veröffentlichung erforderlich." : `Richte ${dialog === "YouTube" ? "Google OAuth und YouTube Data API" : "TikTok Login Kit und Content Posting API"} ein und hinterlege die Secrets ausschließlich serverseitig.`}</div><button className="primary-small mt-5 w-full justify-center" onClick={() => setDialog(null)}>Verstanden</button></>}
      </div></div>}
  </main>;
}
