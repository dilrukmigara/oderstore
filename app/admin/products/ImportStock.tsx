"use client";

import { useState } from "react";

type Category = {id:string; name:string};
type Product = {id:string;name:string;price:number|string;stock:number;imageUrl?:string|null;categoryId:string};
type Row = {code:string;name:string;price:number;stock:number;photo:string;issue:string;kg:boolean;qty:number;old?:Product;selected:boolean;group:string;status:string};

function parseStock(raw:string, catalog:Product[]):Row[] {
  const header=raw.match(/(\d+) items<!--(LCS-STOCK|GOAL-STORE)-1-->/);
  if(!header || !raw.includes(header[2]==="LCS-STOCK"?"<!--LCS-END-->":"<!--GOAL-END-->")) throw Error("Choose a complete LCS Stock or GoalPOS Store HTML export.");
  const rows:Row[]=[];
  const counts=new Map<string,number>();
  const norm=(s:string)=>s.normalize().trim().toLowerCase().replace(/\s+/g," ");
  const pattern=/<article data-lcs="([^"]+)">(?:<img alt="" src="([^"]+)">)?<div>/g;
  let hit;
  while((hit=pattern.exec(raw))){
    const {itemCode,en,si,qty,unit,price}=JSON.parse(decodeURIComponent(hit[1]));
    const code=String(itemCode??"");
    const kg=unit==="kg";
    const parts=[...new Set([en,si].map(x=>typeof x==="string"?x.trim():"").filter(Boolean))];
    const name=parts.join(" · ")+(kg?" (1 kg)":"");
    const old=catalog.find(p=>p.id==="stock-"+code);
    const photo=hit[2]||"";
    const issue=!/^\d{1,16}$/.test(code)?"Missing code · use LCS v2":
      !parts.length||name.length>260?"Check name":
      !(Number.isFinite(price)&&price>0&&price<1e8)?"Invalid price":
      !["kg","pc"].includes(unit)||!Number.isFinite(qty)||qty<0||qty>999999999||(!kg&&!Number.isInteger(qty))?"Invalid quantity":
      photo&&(!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photo)||photo.length>5500000)?"Invalid photo":
      catalog.some(p=>p.id!==old?.id&&[name,...parts].some(s=>norm(s)===norm(p.name)))?"Name already listed · review manually":
      old&&norm(old.name)!==norm(name)?"Code belongs to another name · review manually":"";
    counts.set(code,(counts.get(code)||0)+1);
    rows.push({code,name,price:Number(price),qty:Number(qty),stock:Math.floor(qty),kg,photo,old,issue,selected:false,group:"",status:""});
  }
  if(!rows.length||rows.length>1000||rows.length!==Number(header[1])||rows.length!==raw.split("<article data-lcs=").length-1)throw Error("Incomplete backup or more than 1,000 products.");
  for(const row of rows){
    if(counts.get(row.code)!==1)row.issue="Duplicate code";
    row.selected=!row.issue&&!row.old;
  }
  return rows;
}

async function thumbnail(src:string){
  const img=new Image();img.src=src;await img.decode();
  const scale=Math.min(1,360/Math.max(img.width,img.height));
  const canvas=document.createElement("canvas");
  canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
  canvas.getContext("2d")!.drawImage(img,0,0,canvas.width,canvas.height);
  return canvas.toDataURL("image/jpeg",.74);
}

export default function ImportStock({categories,refresh}:{categories:Category[];refresh:()=>void}){
  const [rows,setRows]=useState<Row[]>([]);
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  const [category,setCategory]=useState("");
  const [photos,setPhotos]=useState(true);
  const [replace,setReplace]=useState(false);
  const selected=rows.filter(r=>r.selected&&!r.issue);
  function patch(code:string,x:Partial<Row>){setRows(all=>all.map(r=>r.code===code?{...r,...x}:r))}
  async function read(file:File){
    setBusy(true);setRows([]);setReplace(false);setMessage("Reading products…");
    try{
      if(file.size>180*1024*1024)throw Error("Maximum file size is 180 MB.");
      const res=await fetch("/api/admin/products",{cache:"no-store"});
      if(!res.ok)throw Error("Please sign in as admin.");
      const data=await res.json();
      if(!Array.isArray(data.products))throw Error("Could not load products.");
      const items=parseStock(await file.text(),data.products);
      setRows(items);setMessage(items.length+" items · "+items.filter(r=>r.issue).length+" blocked. Review before importing.");
    }catch(e){setMessage(e instanceof SyntaxError||e instanceof URIError?"Invalid backup data.":e instanceof Error?e.message:"Unable to read file.")}
    finally{setBusy(false)}
  }
  async function run(){
    if(!selected.length||busy)return;
    if(selected.some(r=>!r.old&&!r.group&&!category)){setMessage("Choose a category for every new product.");return}
    if(!confirm("Import "+selected.length+" products? New items will be visible online. "+(replace?"Selected existing stock counts will be replaced.":"Existing stock counts will be preserved.")))return;
    setBusy(true);let done=0,failed=0;
    for(const r of selected){
      try{
        const imageUrl=photos&&r.photo?await thumbnail(r.photo):undefined;
        const res=await fetch("/api/admin/products"+(r.old?"/"+encodeURIComponent(r.old.id):""),{
          method:r.old?"PATCH":"POST",headers:{"Content-Type":"application/json"},
          body:JSON.stringify({name:r.name,price:r.price,stock:!r.old||replace?r.stock:undefined,
            categoryId:r.group||r.old?.categoryId||category,imageUrl,importCode:r.old?undefined:r.code})
        });
        if(!res.ok)throw Error("Failed");
        const old=(await res.json()).product;
        if(!old?.id)throw Error("Refresh");
        patch(r.code,{selected:false,status:"Saved",old});done++;
      }catch{failed++;patch(r.code,{status:"Failed · check photo or reload backup to verify"})}
      setMessage(done+" saved · "+failed+" failed · "+(selected.length-done-failed)+" remaining");
    }
    setBusy(false);refresh();
  }
  const input="rounded-md border bg-white p-2 text-sm max-w-full";
  const choices=categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>);
  return <details className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm">
    <summary className="cursor-pointer font-semibold text-green-900">Import stock HTML · බඩු එකතු කරන්න</summary>
    <p className="my-3">LCS Stock v2 → Backup → Download HTML. Only sale details and optional photos are sent. Never upload shop.db.</p>
    <details className="mb-4"><summary className="cursor-pointer underline">Export current GoalPOS V5 products</summary>
      <p className="my-2">Download <a className="font-bold underline" href="/export_store.py" download>export_store.py</a> into your GoalPOS V5 folder beside shop.db. Open Command Prompt in that folder and run</p>
      <code className="block break-all rounded bg-white p-2">runtime\python.exe export_store.py</code>
      <p>Choose the generated GoalPOS-Store HTML below. The exporter reads the local database without modifying it.</p>
    </details>
    <fieldset disabled={busy} className="min-w-0 space-y-3">
      <input className="block w-full" type="file" accept=".html,text/html" onChange={e=>{const f=e.target.files?.[0];e.target.value="";if(f)void read(f)}}/>
      {rows.length>0&&<>
        <select aria-label="Default category" className={input} value={category} onChange={e=>setCategory(e.target.value)}><option value="">Category for new products</option>{choices}</select>
        <p>Kg items sell as whole 1 kg packs. Fractions stay offline. Quantities are a snapshot. New items are checked by default.</p>
        <label className="block"><input type="checkbox" checked={photos} onChange={e=>setPhotos(e.target.checked)}/> Include compressed photos</label>
        <label className="block"><input type="checkbox" checked={replace} onChange={e=>setReplace(e.target.checked)}/> Replace selected existing stock counts (check pending orders first)</label>
        <div className="flex flex-wrap gap-2">{["New only","All valid","Clear"].map((a,i)=><button key={a} type="button" className={input} onClick={()=>setRows(rows.map(r=>({...r,selected:!r.issue&&(i===1||i===0&&!r.old)})))}>{a}</button>)}</div>
        <div className="max-h-96 overflow-auto rounded-lg bg-white">{rows.map((r,i)=><div key={i} className="flex flex-wrap items-center gap-2 border-b p-3">
          <label className="min-w-0 flex-1 break-words"><input type="checkbox" disabled={!!r.issue} checked={r.selected} onChange={e=>patch(r.code,{selected:e.target.checked})}/> <b>#{r.code} {r.name}</b>
            <span className="block">{r.old?"Update · Rs. "+r.old.price+" → ":"New · "}Rs. {r.price} · {r.kg?r.qty+" kg → ":""}{r.old&&!replace?r.old.stock:r.stock} units {r.photo?"· Photo":""}</span>
            <span className={r.issue||r.status.startsWith("Failed")?"text-red-700":"text-green-700"}>{r.issue||r.status}</span>
          </label>
          {!r.issue&&<select className={input} aria-label={"Category "+r.code} value={r.group} onChange={e=>patch(r.code,{group:e.target.value})}><option value="">{r.old?"Keep category":"Default category"}</option>{choices}</select>}
        </div>)}</div>
        <button type="button" className="rounded-lg bg-green-800 px-4 py-3 font-semibold text-white disabled:opacity-50" disabled={!selected.length} onClick={run}>Import selected ({selected.length})</button>
      </>}
    </fieldset>
    <p role="status" className="mt-2 font-medium">{message}</p>
  </details>
}
