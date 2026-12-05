"use client";
import Link from "next/link";
import {useState} from "react";
type Subject={title:string;text:string;href:string;link:string};
const icons=["M4 7h16v14H4z M8 7V4h8v3","M12 21V10 M12 14C3 14 3 4 3 4c9 0 9 10 9 10 M12 11c0-7 9-8 9-8s1 8-9 8","M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M4 21v-2a8 8 0 0 1 16 0v2","M4 4h16v13H9l-5 4z M8 9h8 M8 13h5","M12 3l8 3v6c0 4-3 7-8 9-5-2-8-5-8-9V6z M8 12l3 3 5-6","M3 8h18v12H3z M3 8l9 7 9-7"];
export function SupportTopics({subjects}:{subjects:readonly Subject[]}){
 const [query,setQuery]=useState("");
 const filtered=subjects.map((subject,i)=>({subject,i})).filter(({subject})=>[subject.title,subject.text,subject.link].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
 return <div><label className="sh-support-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><span className="sh-support-sr">Search support topics</span><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search support topics..."/></label><p className="sh-support-sr" role="status">{filtered.length} topics found</p><div className="sh-support-grid">{filtered.map(({subject,i})=><Link key={subject.href} href={subject.href} className="sh-support-card"><div className="sh-support-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[i]}/></svg></div><h3>{subject.title}</h3><p>{subject.text}</p><span>{subject.link} <span aria-hidden="true">↗</span></span></Link>)}</div>{!filtered.length&&<div className="sh-support-empty"><p>No matching topics. Try a different search or contact SmartHub.</p><Link href="/contact" className="editorial-inline-link">Contact support ↗</Link></div>}</div>;
}
