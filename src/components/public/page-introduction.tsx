import Link from "next/link";
import Image from "next/image";
type Props={variant:string;kicker:string;first:string;second:string;description:string;primary:{label:string;href:string};secondary:{label:string;href:string};image?:string;note?:string};
export function PageIntroduction({variant,kicker,first,second,description,primary,secondary,image,note}:Props){
return <section className={"sh-page-intro sh-intro-"+variant}><div className="sh-intro-inner">
<div className="sh-intro-heading"><p className="sh-intro-kicker">{kicker}</p><h1><span>{first}</span><span>{second}</span></h1></div>
<div className="sh-intro-copy"><p>{description}</p><div className="sh-intro-actions"><Link className="sh-intro-button" href={primary.href}>{primary.label}<span aria-hidden="true">↗</span></Link><Link className="sh-intro-secondary" href={secondary.href}>{secondary.label} ↗</Link></div>{note&&<p className="sh-intro-note">{note}</p>}</div>
{image&&<figure className="sh-intro-photo"><Image src={image} alt="Illustrative agricultural imagery" fill sizes="(max-width:700px) 95vw, 90vw" priority style={{objectFit:"cover"}}/><figcaption>Illustrative imagery</figcaption></figure>}
{variant==="process"&&<ol className="sh-process-track">{["Request","Review","Quote","Deliver","Reconcile"].map((stage,i)=><li key={stage}><span>0{i+1}</span>{stage}</li>)}</ol>}
</div></section>;}
