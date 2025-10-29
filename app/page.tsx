"use client";
import React, { useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Card, { CardHeader, CardTitle, CardContent } from "@/components/ui/Card";

function classNames(...c: (string | false | null | undefined)[]) { return c.filter(Boolean).join(" "); }

// Color por estado (más visual)
const STATUS_COLOR_MAP: Record<string, {badge: string; dot: string; chip: string; ring: string}> = {
  "nuevo":       { badge: "bg-sky-100 text-sky-700",         dot: "bg-sky-500",     chip: "bg-sky-100 text-sky-800",         ring: "ring-sky-200" },
  "contactado":  { badge: "bg-indigo-100 text-indigo-700",   dot: "bg-indigo-500",  chip: "bg-indigo-100 text-indigo-800",   ring: "ring-indigo-200" },
  "reunión":     { badge: "bg-violet-100 text-violet-700",   dot: "bg-violet-500",  chip: "bg-violet-100 text-violet-800",   ring: "ring-violet-200" },
  "reunion":     { badge: "bg-violet-100 text-violet-700",   dot: "bg-violet-500",  chip: "bg-violet-100 text-violet-800",   ring: "ring-violet-200" },
  "propuesta":   { badge: "bg-amber-100 text-amber-700",     dot: "bg-amber-500",   chip: "bg-amber-100 text-amber-800",     ring: "ring-amber-200" },
  "negociando":  { badge: "bg-fuchsia-100 text-fuchsia-700", dot: "bg-fuchsia-500", chip: "bg-fuchsia-100 text-fuchsia-800", ring: "ring-fuchsia-200" },
  "ganado":      { badge: "bg-emerald-100 text-emerald-700", dot: "bg-emerald-500", chip: "bg-emerald-100 text-emerald-800", ring: "ring-emerald-200" },
  "perdido":     { badge: "bg-rose-100 text-rose-700",       dot: "bg-rose-500",    chip: "bg-rose-100 text-rose-800",       ring: "ring-rose-200" },
};

function statusColors(estado: string){
  const e = (estado||"").toLowerCase();
  return STATUS_COLOR_MAP[e] || { badge:"bg-slate-100 text-slate-700", dot:"bg-slate-400", chip:"bg-slate-100 text-slate-700", ring:"ring-slate-200" };
}

// Intent mapping for statuses
function leadIntent(estado: string): "default"|"success"|"warning"|"danger" {
  const s = (estado||"").toLowerCase();
  if (["ganado","aprobado","activo","ok","cerrado"].some(k=> s.includes(k))) return "success";
  if (["reunión","reunion","demo","propuesta","en curso","pendiente","negociando","contactado"].some(k=> s.includes(k))) return "warning";
  if (["perdido","rechazado","bloqueado","sin respuesta","incidencia"].some(k=> s.includes(k))) return "danger";
  return "default";
}

function statusClasses(estado:string){
  const intent = leadIntent(estado);
  if (intent==="success") return "bg-emerald-100 text-emerald-700 ring-emerald-200";
  if (intent==="warning") return "bg-amber-100 text-amber-800 ring-amber-200";
  if (intent==="danger")  return "bg-rose-100 text-rose-700 ring-rose-200";
  return "bg-slate-100 text-slate-700 ring-slate-200";
}

function Badge({ children, intent = "default" }:{ children: React.ReactNode, intent?: "default"|"success"|"warning"|"danger" }){
  // Si el contenido es el nombre del estado, usa colores dedicados; si no, usa intents
  const text = typeof children === "string" ? children : "";
  const c = text ? statusColors(text) : null;
  if (c) {
    return <span className={"inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium "+c.badge}>{children}</span>;
  }
  const map: Record<string,string> = {
    default: "bg-slate-100 text-slate-700",
    success: "bg-emerald-100 text-emerald-700",
    warning: "bg-amber-100 text-amber-800",
    danger:  "bg-rose-100 text-rose-700",
  };
  return <span className={"inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium "+(map[intent]||map.default)}>{children}</span>;
}

function StatusSelect({ value, options, onChange }:{ value:string; options:string[]; onChange:(v:string)=>void; }){
  const [open, setOpen] = useState(false);
  const btnRef = React.useRef<HTMLButtonElement|null>(null);
  const listRef = React.useRef<HTMLDivElement|null>(null);

  React.useEffect(()=>{
    function onDoc(e:MouseEvent){
      if(!open) return;
      const t = e.target as Node;
      if(btnRef.current?.contains(t)) return;
      if(listRef.current?.contains(t)) return;
      setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return ()=> document.removeEventListener("mousedown", onDoc);
  }, [open]);

  return (
    <div className="relative">
      <button
        ref={btnRef}
        type="button"
        className={"h-8 px-3 rounded-xl text-sm font-medium inline-flex items-center gap-2 ring-1 "+statusClasses(value)}
        onClick={(e)=> { e.stopPropagation(); setOpen(o=>!o); }}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="inline-flex items-center gap-2">
          <span className={
            "h-2 w-2 rounded-full "+
            (leadIntent(value)==="success"?"bg-emerald-500":leadIntent(value)==="warning"?"bg-amber-500":leadIntent(value)==="danger"?"bg-rose-500":"bg-slate-400")
          } />
          {value}
        </span>
        <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor" className="opacity-70">
          <path d="M5.25 7.5l4.5 4.5 4.5-4.5" />
        </svg>
      </button>
      {open && (
        <div
          ref={listRef}
          role="listbox"
          className="absolute z-50 mt-2 w-56 rounded-xl bg-white shadow-lg ring-1 ring-slate-200 p-1 max-h-60 overflow-y-auto"
        >
          {options.map(opt=>{
            const cls = statusColors(opt).chip + " " + statusColors(opt).ring;
            const isSel = opt===value;
            return (
              <button
                key={opt}
                role="option"
                aria-selected={isSel}
                className={"w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 hover:bg-slate-50 "+(isSel ? "ring-1 " + statusColors(opt).ring : "")}
                onClick={(e)=> { e.stopPropagation(); onChange(opt); setOpen(false); }}
              >
                <span className={"h-2 w-2 rounded-full "+(leadIntent(opt)==="success"?"bg-emerald-500":leadIntent(opt)==="warning"?"bg-amber-500":leadIntent(opt)==="danger"?"bg-rose-500":"bg-slate-400")} />
                <span className={statusColors(opt).chip + " px-2 py-0.5 rounded-full"}>{opt}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Semaforo({ dias }:{ dias:number }){
  const color = dias > 7 ? "bg-green-500" : dias >= 3 ? "bg-amber-500" : "bg-rose-500";
  return (
    <div className="flex items-center gap-2">
      <span className={"h-2.5 w-2.5 rounded-full "+color} />
      <span className="text-xs text-slate-600">{dias} días</span>
    </div>
  );
}

// Seed data
type Lead = { id:string; empresa:string; valor:number; estado:string };
type SeedMap = Record<string, Lead[]>;
const LEAD_STATES = ["Nuevo","Contactado","Reunión","Propuesta","Negociando","Ganado","Perdido"] as const;
const seedLeads: SeedMap = {
  "Nuevo": [{ id:"L-001", empresa:"Acme SA", valor: 1200, estado:"Nuevo" }],
  "Contactado": [{ id:"L-002", empresa:"Logi Iberia", valor: 2500, estado:"Contactado" }],
  "Propuesta": [{ id:"L-003", empresa:"TransEuropa", valor: 4800, estado:"Propuesta" }],
  "Negociando": [{ id:"L-004", empresa:"Frio Norte", valor: 3300, estado:"Negociando" }],
  "Reunión": [], "Ganado": [], "Perdido": []
};

function Leads(){
  const [leads, setLeads] = useState<SeedMap>(seedLeads);
  const [filter, setFilter] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  function toFlat(m: SeedMap){
    const out: any[] = [];
    Object.keys(m).forEach((k)=> m[k].forEach((l:any)=> out.push({...l, estado:k})));
    return out;
  }
  const flat = toFlat(leads);
  const filtered = flat.filter(l=> l.empresa.toLowerCase().includes(filter.toLowerCase()));
  const selected = flat.find(l=> l.id===selectedId) || null;

  React.useEffect(() => {
    async function fetchDocs() {
      if (!selected) return;
      try {
        const res = await fetch(`/api/list?client=${encodeURIComponent(selected.empresa)}&leadId=${encodeURIComponent(selected.id)}`);
        if (!res.ok) return;
        const data = await res.json();
        if (data?.items) {
          setLeadDocs(prev => ({
            ...prev,
            [selected.id]: data.items.map((it: any) => it.url || it.pathname).filter(Boolean),
          }));
        }
      } catch (e) {
        // opcional: console.warn("No se pudieron listar docs", e);
      }
    }
    fetchDocs();
  }, [selected?.id, selected?.empresa]);


  const [editingPrice, setEditingPrice] = useState<{id:string | null; value:string}>({ id:null, value:"" });
  const [leadNotes, setLeadNotes] = useState<Record<string,string[]>>({});
  const [leadDocs, setLeadDocs] = useState<Record<string,string[]>>({});

  // Contact info per lead
  type LeadContact = { person: string; phone: string; email: string };
  const [leadContacts, setLeadContacts] = useState<Record<string, LeadContact>>({});
  function contactOf(id:string): LeadContact { return leadContacts[id] || { person:"", phone:"", email:"" }; }
  function setContact(id:string, field:keyof LeadContact, value:string){
    setLeadContacts(prev => ({ ...prev, [id]: { ...contactOf(id), [field]: value } }));
  }

  function notesOf(id:string){ return leadNotes[id] || []; }
  function docsOf(id:string){ return leadDocs[id] || []; }
  function removeNote(id:string, idx:number){ setLeadNotes(p=> ({...p, [id]: notesOf(id).filter((_,i)=> i!==idx)})); }
  function removeDoc(id:string, idx:number){ setLeadDocs(p=> ({...p, [id]: docsOf(id).filter((_,i)=> i!==idx)})); }

  function setLeadState(id:string, estado:string){
    const lead = flat.find(l=> l.id===id); if(!lead) return;
    setLeads(prev => {
      const from = lead.estado; const to = estado;
      const removed = prev[from].filter(l=> l.id!==id);
      const moved = { ...lead, estado: to };
      return { ...prev, [from]: removed, [to]: [...prev[to], moved] };
    });
  }

  function startEditPrice(l: Lead){ setEditingPrice({ id:l.id, value:String(l.valor) }); }
  function commitPrice(){ if(!editingPrice.id) return; const val = Number(editingPrice.value||0); setLeads(prev=> {
    const out: SeedMap = { ...prev };
    Object.keys(out).forEach(k=> out[k] = out[k].map(l=> l.id===editingPrice.id ? ({...l, valor: val}) : l));
    return out;
  }); setEditingPrice({ id:null, value:"" }); }

  // Upload / Delete with Vercel Blob
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  async function uploadDocForLead(file: File, lead: { id: string; empresa: string }) {
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("client", lead.empresa);
      form.append("leadId", lead.id);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      if (!res.ok) { const t = await res.text(); throw new Error("Error subiendo documento: " + t); }
      const data = await res.json();
      setLeadDocs((prev) => {
        const list = prev[lead.id] || [];
        return { ...prev, [lead.id]: [...list, data.url || data.name || "Documento"] };
      });
    } finally {
      setUploading(false);
    }
  }

  async function deleteDocForLead(leadId: string, doc: string){
    try{
      await fetch("/api/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: doc })
      });
    } finally {
      setLeadDocs(prev => ({ ...prev, [leadId]: (prev[leadId] || []).filter(d => d !== doc) }));
    }
  }

  function onPickFile(lead: { id: string; empresa: string }) {
    const input = fileInputRef.current; if (!input) return;
    input.dataset.leadId = lead.id;
    input.dataset.leadEmpresa = lead.empresa;
    input.click();
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    const leadId = e.currentTarget.dataset.leadId!;
    const empresa = e.currentTarget.dataset.leadEmpresa!;
    if (!files || files.length === 0) return;
    const file = files[0];
    uploadDocForLead(file, { id: leadId, empresa });
    e.currentTarget.value = "";
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <input className="pl-3 pr-2 py-2 rounded-xl border w-full max-w-sm" placeholder="Buscar clientes..." value={filter} onChange={e=> setFilter(e.target.value)} />
      </div>

      <Card>
        <CardHeader><CardTitle>Leads</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500">
                  <th className="py-2 pr-4">ID</th>
                  <th className="py-2 pr-4">Empresa</th>
                  <th className="py-2 pr-4">Estado</th>
                  <th className="py-2 pr-4">Valor</th>
                  <th className="py-2 pr-4">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(l=> (
                  <tr key={l.id} className={classNames("border-t border-slate-200 hover:bg-slate-50/70", selectedId===l.id && "bg-slate-50")} onClick={()=> setSelectedId(l.id)}>
                    <td className="py-2 pr-4">{l.id}</td>
                    <td className="py-2 pr-4">{l.empresa}</td>
                    <td className="py-2 pr-4"> onClick={e=> e.stopPropagation()}>
  <StatusSelect value={l.estado as string} options={LEAD_STATES as unknown as string[]} onChange={(v)=> setLeadState(l.id, v)} />
</td>
                    <td className="py-2 pr-4" onClick={e=> e.stopPropagation()}>
                      {editingPrice.id===l.id? (
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            className="h-8 w-24 rounded-xl border px-2"
                            value={editingPrice.value}
                            onChange={e=> setEditingPrice(p=> ({...p, value:e.target.value}))}
                            onKeyDown={e=> { if(e.key==='Enter') commitPrice(); if(e.key==='Escape') setEditingPrice({id:null,value:""}); }}
                          />
                          <span className="text-xs text-slate-500">EUR</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span>€{l.valor.toLocaleString()}</span>
                          <Button variant="secondary" size="sm" className="h-8" onClick={()=> startEditPrice(l)}>✎</Button>
                        </div>
                      )}
                    </td>
                    <td className="py-2 pr-4">
                      <div className="flex items-center gap-2" onClick={e=> e.stopPropagation()}>
                        <Button variant="ghost" size="sm" className="h-8">Ver</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {selected && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-cyan-100 flex items-center justify-center">💼</div>
              <div>
                <div className="text-2xl font-semibold">{selected.empresa}</div>
                <div className="text-slate-600 text-sm">Oportunidad en evaluación</div>
                <div className="mt-2 flex gap-2 flex-wrap"><Badge intent={leadIntent(selected.estado)}>{selected.estado}</Badge></div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl border p-4 md:col-span-1">
                <div className="font-medium mb-3">Contacto</div>
                <div className="space-y-3 text-sm">
                  <div>
                    <label className="block text-slate-600 mb-1">Persona de contacto</label>
                    <input className="w-full h-9 rounded-xl border px-3" placeholder="Nombre y apellidos"
                      value={contactOf(selected.id).person}
                      onClick={e=> e.stopPropagation()}
                      onChange={e=> setContact(selected.id, "person", e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">Teléfono</label>
                    <input className="w-full h-9 rounded-xl border px-3" placeholder="+34 600 000 000"
                      value={contactOf(selected.id).phone}
                      onClick={e=> e.stopPropagation()}
                      onChange={e=> setContact(selected.id, "phone", e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">Email</label>
                    <input type="email" className="w-full h-9 rounded-xl border px-3" placeholder="nombre@empresa.com"
                      value={contactOf(selected.id).email}
                      onClick={e=> e.stopPropagation()}
                      onChange={e=> setContact(selected.id, "email", e.target.value)} />
                  </div>
                </div>
              </div>
              <div className="md:col-span-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-2xl border p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="font-medium">Notas</div>
                      {/* Nota rápida: podrías abrir modal; aquí lo simplificamos */}
                    </div>
                    <ul className="space-y-2 text-sm">
                      {notesOf(selected.id).map((n,i)=> (
                        <li key={i} className="flex items-center justify-between">
                          <span>{n}</span>
                          <Button variant="secondary" size="sm" className="bg-rose-600 hover:bg-rose-700 text-white" onClick={()=> removeNote(selected.id,i)}>Eliminar</Button>
                        </li>
                      ))}
                      {notesOf(selected.id).length===0 && (<li className="text-xs text-slate-400">Sin notas</li>)}
                    </ul>
                  </div>
                  <div className="rounded-2xl border p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="font-medium">Documentos</div>
                      <Button onClick={(e) => { e.stopPropagation(); selected && onPickFile(selected); }} disabled={uploading}>
                        {uploading ? "Subiendo..." : "Subir documento"}
                      </Button>
                    </div>
                    <ul className="space-y-2 text-sm">
                      {docsOf(selected.id).map((d,i)=> (
                        <li key={i} className="flex items-center justify-between">
                          {/^https?:\/\//.test(d) ? (
                            <a href={d} target="_blank" rel="noreferrer" className="underline">
                              {decodeURIComponent(d.split("/").pop() || "Documento")}
                            </a>
                          ) : (
                            <span>{d}</span>
                          )}
                          <Button variant="secondary" size="sm" className="bg-rose-600 hover:bg-rose-700 text-white"
                            onClick={() => (/^https?:\/\//.test(d) ? deleteDocForLead(selected.id, d) : removeDoc(selected.id, i))}>
                            Eliminar
                          </Button>
                        </li>
                      ))}
                      {docsOf(selected.id).length===0 && (<li className="text-xs text-slate-400">Sin documentos</li>)}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Hidden file input for uploads */}
      <input ref={fileInputRef} type="file" className="hidden" onChange={onFileChange} />
    </div>
  );
}

function Clientes(){
  const [clients] = useState([
    { id:"C-001", empresa:"Acme SA", estado:"Activo", fechaObjetivo:"2025-11-01", dias: 5, responsable:"María" },
    { id:"C-002", empresa:"Logi Iberia", estado:"Pendiente", fechaObjetivo:"2025-12-15", dias: 2, responsable:"Juan" },
  ]);
  const [filter, setFilter] = useState("");
  const filtered = clients.filter(c=> c.empresa.toLowerCase().includes(filter.toLowerCase()));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = clients.find(c=> c.id===selectedId) || null;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <input className="pl-3 pr-2 py-2 rounded-xl border w-full max-w-sm" placeholder="Buscar clientes..." value={filter} onChange={e=> setFilter(e.target.value)} />
      </div>

      <Card>
        <CardHeader><CardTitle>Clientes</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500">
                  <th className="py-2 pr-4">ID</th>
                  <th className="py-2 pr-4">Empresa</th>
                  <th className="py-2 pr-4">Estado</th>
                  <th className="py-2 pr-4">Objetivo</th>
                  <th className="py-2 pr-4">Semáforo</th>
                  <th className="py-2 pr-4">Responsable</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(c=> (
                  <tr key={c.id} className={classNames("border-t border-slate-200 hover:bg-slate-50/70", selectedId===c.id && "bg-slate-50")} onClick={()=> setSelectedId(c.id)}>
                    <td className="py-2 pr-4">{c.id}</td>
                    <td className="py-2 pr-4">{c.empresa}</td>
                    <td className="py-2 pr-4">{c.estado}</td>
                    <td className="py-2 pr-4">{c.fechaObjetivo}</td>
                    <td className="py-2 pr-4"><Semaforo dias={c.dias}/></td>
                    <td className="py-2 pr-4">{c.responsable}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Dashboard(){
  const kpi = [
    { label:"Leads activos", value: 12 },
    { label:"Clientes", value: 34 },
    { label:"Propuestas en curso", value: 6 },
    { label:"Ganados este mes", value: 3 },
  ];
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpi.map((k,i)=> (
          <Card key={i}>
            <CardHeader className="pb-1"><CardTitle className="text-slate-500">{k.label}</CardTitle></CardHeader>
            <CardContent className="pt-0"><div className="text-3xl font-semibold">{k.value}</div></CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader><CardTitle>Resumen</CardTitle></CardHeader>
        <CardContent>
          <p>Bienvenido al panel de control.</p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function Page(){
  const [active, setActive] = useState<"dashboard"|"clientes"|"leads">("leads");
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-6">
        <aside className="hidden lg:block">
          <div className="sticky top-20 space-y-4">
            <div className="font-semibold text-slate-700 px-1">Panel</div>
            <div className="flex flex-col gap-2">
              <Button variant={active==='dashboard'? 'secondary':'ghost'} onClick={()=> setActive('dashboard')}>Dashboard</Button>
              <Button variant={active==='clientes'? 'secondary':'ghost'} onClick={()=> setActive('clientes')}>Clientes</Button>
              <Button variant={active==='leads'? 'secondary':'ghost'} onClick={()=> setActive('leads')}>Leads</Button>
            </div>
          </div>
        </aside>
        <main>{active==='dashboard' && <Dashboard/>}{active==='clientes' && <Clientes/>}{active==='leads' && <Leads/>}</main>
      </div>
      <footer className="py-6 text-center text-xs text-slate-500">Vista previa — Dashboard · Clientes · Leads</footer>
    </div>
  );
}
