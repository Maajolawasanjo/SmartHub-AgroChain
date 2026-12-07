import Link from "next/link";
import type {Metadata} from "next";
import {PublicShell} from "@/components/public-shell";
import {ContactForm} from "@/components/public/contact-form";
import {safeCatalogSlug} from "@/lib/public/catalog";
import {Eyebrow} from "@/components/public/editorial";
export const metadata:Metadata={title:"Contact SmartHub Agrochain | Sourcing, Farmers & Partnerships",description:"Talk to SmartHub Agrochain about agricultural sourcing needs, farmer participation, logistics collaboration and the right next step for your business."};
export default async function Contact({searchParams}:{searchParams:Promise<{interest?:string;product?:string}>}){
 const p=await searchParams,product=safeCatalogSlug(p.product??"")??"";
 const siteKey=process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY??"";
 const enabled=process.env.PUBLIC_CONTACT_ENABLED==="true"&&!!process.env.DATABASE_URL&&!!process.env.TURNSTILE_SECRET_KEY&&!!process.env.CONTACT_HASH_SECRET&&!!siteKey;
 return <PublicShell><div className="editorial-service editorial-service-contact">
  <section className="container contact-editorial">
   <div className="contact-editorial-intro"><div><Eyebrow>Contact SmartHub Agrochain</Eyebrow><h1>Let's <em>talk.</em></h1></div><p>Tell us what you need. We're here to discuss sourcing, farm participation and collaboration.</p></div>
   <section id="contact-form" aria-label="Send a message"><ContactForm enabled={enabled} siteKey={siteKey} interest={p.interest??"other"} product={product}/></section>
   <div id="contact-options" className="contact-editorial-note"><span>Looking for a quick answer?</span><Link href="/faq">Frequently asked questions ↗</Link><Link href="/help">Help centre ↗</Link></div>
  </section>
 </div></PublicShell>;
}
