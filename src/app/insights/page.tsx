import Link from "next/link";
import Image from "next/image";
import {InsightBrowser} from "@/components/public/insight-browser";
import {PageIntroduction} from "@/components/public/page-introduction";
import type {Metadata} from "next";
import {PublicShell} from "@/components/public-shell";
import {EditorialCTA,Eyebrow} from "@/components/public/editorial";
import {publicArticles} from "@/lib/public/catalog";
export const metadata:Metadata={title:"Agriculture Insights Nigeria",description:"Explore ideas about Nigerian agriculture, agricultural markets, food systems, AgriTech and supply-chain technology."};
export const dynamic="force-dynamic";

export default async function Insights(){const {items,state}=await publicArticles();const featured=items[0];return <PublicShell><div className="editorial-service editorial-service-insights"><PageIntroduction variant={"insights"} kicker={"SmartHub Agrochain insights"} first={"Ideas that move"} second={"agriculture forward."} description={"Perspectives on farming, markets, technology and the agricultural supply chain."} primary={{"label":"Browse insights","href":"#published-insights"}} secondary={{"label":"Our approach","href":"/about"}}/><section className="container sh-insight-feature"><figure><Image src="/site-images/Featured%20insight.jpg" alt="Agricultural landscape" fill sizes="(max-width:800px) 92vw, 60vw" style={{objectFit:"cover"}}/></figure><div className="sh-buy-copy"><Eyebrow>{featured?"Featured insight":"Knowledge & perspectives"}</Eyebrow><h2>{featured?featured.title:"Ideas for a better-connected agricultural future."}</h2><p>{featured?featured.summary:"Explore the relationship between agricultural production, technology, business demand and the systems connecting them."}</p>{featured?<Link className="sh-journey-cta" href={`/insights/${featured.slug}`}>Read insight ↗</Link>:<a className="sh-journey-cta" href="#published-insights">Explore our themes ↗</a>}</div></section>
<section id="published-insights" className="container sh-insight-library"><div className="sh-buy-head"><div><Eyebrow>Knowledge & perspectives</Eyebrow><h2>Explore<br/><em>insights.</em></h2></div><p>Discover perspectives on agriculture, technology, markets and the supply chain.</p></div><InsightBrowser items={items.map(a=>({slug:a.slug,title:a.title,summary:a.summary??"",category:a.category??"General",date:a.publishedAt?.toLocaleDateString("en-NG")??""}))} unavailable={state!=="ready"}/><div className="sh-insight-theme-head"><Eyebrow>Editorial themes</Eyebrow><h3>What we explore.</h3></div><div className="sh-insight-theme-grid">{[
 ["Agriculture","Farming, food systems and agricultural markets.","Agricultural perspectives.jpg"],
 ["Technology","AgriTech and agricultural innovation.","Agricultural technology.jpg"],
 ["Supply chain","Sourcing, logistics and market connections.","Supply chain insights.jpg"]
 ].map(([title,copy,image])=><article key={title}><figure><Image src={"/site-images/"+encodeURIComponent(image)} alt={title} fill sizes="(max-width:800px) 92vw, 33vw" style={{objectFit:"cover"}}/></figure><h3>{title}</h3><p>{copy}</p></article>)}</div></section>
<section className="sh-insight-perspective"><div className="container"><Eyebrow>Looking ahead</Eyebrow><h2>Better information.<br/>Better decisions.<br/><em>Better agriculture.</em></h2><p>Exploring ideas that contribute to a more coordinated agricultural future.</p></div></section>
<EditorialCTA eyebrow="Join the conversation" title="Ideas worth sharing." description="Have an agricultural perspective or editorial enquiry? Get in touch with SmartHub Agrochain." primary={{label:"Contact SmartHub Agrochain",href:"/contact?interest=other"}} secondary={{label:"Our approach",href:"/about"}}/></div></PublicShell>}
