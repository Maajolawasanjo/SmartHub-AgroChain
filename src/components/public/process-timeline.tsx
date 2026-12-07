"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
type Step={number:string;title:string;description:string};
const labels=["Define the need","Assess the request","Review supply","Agree on terms","Coordinate delivery","Reconcile records"];
const paths=[
 "M6 3h9l3 3v15H6z M14 3v5h4 M9 12h6 M9 16h6",
 "M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14 M15 15l6 6",
 "M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10",
 "M5 3h14v18H5z M8 8h8 M8 12h8 M9 16l2 2 4-4",
 "M2 6h13v12H2z M15 10h4l3 4v4h-7 M6 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4 M18 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4",
 "M12 3l8 3v6c0 4-3 7-8 9-5-2-8-5-8-9V6z M8 12l3 3 5-6"
];
export function ProcessTimeline({steps}:{steps:readonly Step[]}){
 const track=useRef<HTMLOListElement>(null);
 const [progress,setProgress]=useState(0);
 const [enhanced,setEnhanced]=useState(false);
 useEffect(()=>{
  const el=track.current;if(!el)return;
  const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0;
  const update=()=>{frame=0;const r=el.getBoundingClientRect();const h=window.innerHeight;const nodes=Array.from(el.querySelectorAll<HTMLElement>(".sh-journey-node"));const first=nodes[0]?.getBoundingClientRect();const last=nodes[nodes.length-1]?.getBoundingClientRect();const a=first?first.top+first.height/2:r.top;const b=last?last.top+last.height/2:r.bottom;const range=Math.max(1,b-a);el.style.setProperty("--journey-rail-end",Math.max(0,r.bottom-b)+"px");setProgress(motion.matches?1:Math.min(1,Math.max(0,(h*.72-a)/range)));};
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
  setEnhanced(true);update();
  window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule);motion.addEventListener("change",schedule);
  return()=>{window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);motion.removeEventListener("change",schedule);if(frame)cancelAnimationFrame(frame);};
 },[]);
 return <div className="sh-journey-layout">
  <div className="sh-journey-lead"><span className="sh-journey-kicker">The SmartHub Agrochain process</span><h2 id="sh-journey-title">From first request.<br/><em>To final receipt.</em></h2><p>Six connected stages. A clear next step at every point in the sourcing journey.</p><p className="editorial-cinematic-note">Illustrative process. No live order data.</p><Link href="/how-it-works" className="sh-journey-cta">Explore the complete journey <span aria-hidden="true">↗</span></Link></div>
  <ol ref={track} className={"sh-journey-track"+(enhanced?" is-enhanced":"")} aria-label="Six sourcing stages">
   <li className="sh-journey-rail" aria-hidden="true" role="presentation"><div style={{transform:"scaleY("+progress+")"}}/></li>
   {steps.map((step,i)=><li key={step.number} className={"sh-journey-step"+(!enhanced||progress>=i/steps.length?" is-reached":"")}><div className="sh-journey-node" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={paths[i]}/></svg></div><div className="sh-journey-card"><span className="sh-journey-stage">STAGE {step.number}</span><h3>{labels[i]??step.title}</h3><p>{step.description}</p></div></li>)}
  </ol>
 </div>;
}
