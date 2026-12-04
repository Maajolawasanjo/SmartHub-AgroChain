"use client";
import {useEffect,useRef,useState} from "react";
type Step={number:string;title:string;description:string};
const labels=["Define the need","Assess the request","Review supply and terms","Agree on the quotation","Coordinate fulfilment","Reconcile records"];
const supporting=["Buyer requirements","Operations review","Reviewed supply","Commercial agreement","Physical delivery","Receipt and settlement"];
export function OpenJourney({steps}:{steps:readonly Step[]}){
 const track=useRef<HTMLOListElement>(null);
 const [state,setState]=useState({progress:0,reached:-1,ready:false});
 useEffect(()=>{
  const el=track.current;if(!el)return;
  const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0;
  const update=()=>{frame=0;const nodes=Array.from(el.querySelectorAll<HTMLElement>(".sh-open-node"));if(!nodes.length)return;
   const centers=nodes.map(n=>{const r=n.getBoundingClientRect();return r.top+r.height/2;});
   const r=el.getBoundingClientRect();const first=centers[0],last=centers[centers.length-1],cursor=window.innerHeight*.68;
   el.style.setProperty("--open-start",Math.max(0,first-r.top)+"px");el.style.setProperty("--open-end",Math.max(0,r.bottom-last)+"px");
   const progress=motion.matches?1:Math.max(0,Math.min(1,(cursor-first)/Math.max(1,last-first)));
   const reached=motion.matches?centers.length-1:centers.reduce((a,y,i)=>y<=cursor?i:a,-1);
   setState({progress,reached,ready:true});
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
  update();window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule);motion.addEventListener("change",schedule);
  const observer=new ResizeObserver(schedule);observer.observe(el);
  return()=>{observer.disconnect();window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);motion.removeEventListener("change",schedule);if(frame)cancelAnimationFrame(frame);};
 },[]);
 return <div className="sh-open-journey"><div className="sh-open-terminal">START <span>Buyer demand</span></div><ol ref={track} className={"sh-open-track"+(state.ready?" is-ready":"")} aria-label="Six stages of managed sourcing"><li className="sh-open-rail" aria-hidden="true" role="presentation"><div style={{transform:"scaleY("+state.progress+")"}}/></li>{steps.map((step,i)=><li key={step.number} className={"sh-open-step"+(!state.ready||i<=state.reached?" is-reached":"")}><div className="sh-open-content"><span className="sh-open-kicker">STAGE {step.number} · {supporting[i]}</span><h3>{labels[i]??step.title}</h3><p>{step.description}</p></div><span className="sh-open-node" aria-hidden="true">{step.number}</span><span className="sh-open-ghost" aria-hidden="true">{step.number}</span></li>)}</ol><div className="sh-open-terminal sh-open-finish">OUTCOME <span>Recorded receipt and reconciliation</span></div></div>;
}
