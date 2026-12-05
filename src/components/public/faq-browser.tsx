"use client";
import {useState} from "react";
type Group={title:string;items:{q:string;a:string}[]};
export function FAQBrowser({sections}:{sections:Group[]}){
 const [query,setQuery]=useState("");const [category,setCategory]=useState("");
 const groups=sections.filter(g=>!category||g.title===category).map(g=>({...g,items:g.items.filter(x=>[g.title,x.q,x.a].join(" ").toLowerCase().includes(query.trim().toLowerCase()))})).filter(g=>g.items.length);
 const count=groups.reduce((n,g)=>n+g.items.length,0);
 return <div className="sh-faq-browser"><aside className="sh-faq-sidebar"><h3>Topics</h3><nav aria-label="Question categories">{["",...sections.map(g=>g.title)].map(c=><button key={c} type="button" aria-pressed={category===c} onClick={()=>setCategory(c)}>{c||"All questions"}</button>)}</nav></aside><div><label className="sh-library-search"><span>Search questions</span><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search frequently asked questions..."/></label><p className="sh-faq-count" role="status">{count} {count===1?"question":"questions"}</p>{groups.map(g=><section key={g.title} className="sh-faq-topic"><h3>{g.title}</h3><div className="sh-faq-list">{g.items.map(x=><details key={x.q}><summary>{x.q}<span aria-hidden="true"/></summary><div className="sh-faq-answer"><p>{x.a}</p></div></details>)}</div></section>)}{!count&&<div className="sh-library-empty"><h3>No matching questions</h3><p>Try another keyword or choose a different topic.</p><button type="button" onClick={()=>{setCategory("");setQuery("");}}>Clear filters</button></div>}</div></div>;
}
