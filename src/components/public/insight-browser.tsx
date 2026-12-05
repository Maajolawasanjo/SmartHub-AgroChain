"use client";
import Link from "next/link";
import {useState} from "react";
type Article={slug:string;title:string;summary:string;category:string;date:string};
export function InsightBrowser({items,unavailable}:{items:Article[];unavailable:boolean}){
 const [query,setQuery]=useState("");const [category,setCategory]=useState("");
 const categories=[...new Set(items.map(a=>a.category))];
 const filtered=items.filter(a=>(!category||a.category===category)&&[a.title,a.summary,a.category].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
 return <div className="sh-insight-browser"><label className="sh-library-search"><span>Search insights</span><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search by title or topic..."/></label><div className="sh-library-tabs" aria-label="Insight categories"><button type="button" aria-pressed={!category} onClick={()=>setCategory("")}>All insights</button>{categories.map(c=><button key={c} type="button" aria-pressed={category===c} onClick={()=>setCategory(c)}>{c}</button>)}</div><div role="status" className="sh-support-sr">{filtered.length} matching insights</div>{filtered.length?<div className="sh-insight-articles">{filtered.map(a=><article key={a.slug}><span>{a.category}{a.date?" · "+a.date:""}</span><h3><Link href={`/insights/${a.slug}`}>{a.title}</Link></h3><p>{a.summary}</p><Link href={`/insights/${a.slug}`} className="editorial-inline-link">Read insight ↗</Link></article>)}</div>:<div className="sh-library-empty"><h3>{items.length?"No matching insights":unavailable?"Insights coming soon":"No insights published yet"}</h3><p>{items.length?"Try a different keyword or category.":"Explore our editorial themes below."}</p></div>}</div>;
}
