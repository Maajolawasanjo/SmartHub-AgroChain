import Link from "next/link";
import {PageIntroduction} from "@/components/public/page-introduction";
import type {Metadata} from "next";
import {PublicShell} from "@/components/public-shell";
import {EditorialPhoto,SectionLead} from "@/components/public/editorial";
import {publicProducts,safeCatalogSearch} from "@/lib/public/catalog";
export const metadata:Metadata={title:"Agricultural Products in Nigeria",description:"Explore agricultural product categories and approved SmartHub AgroChain commodity information. Supply availability is verified separately."};
export const dynamic="force-dynamic";
const guidance=[{title:"Grains",examples:"Maize, rice, sorghum, millet"},{title:"Legumes",examples:"Soybeans, groundnuts, beans"},{title:"Roots & Tubers",examples:"Cassava, yam, sweet potato"}];
export default async function Products({searchParams}:{searchParams:Promise<{q?:string;category?:string}>}){
 const params=await searchParams;const q=safeCatalogSearch(params.q??"");const category=params.category??"";
 const catalog=await publicProducts(q,category);
 return <PublicShell><div className="editorial-catalog">
 <PageIntroduction variant={"catalog"} kicker={"Agricultural product discovery"} first={"Good produce."} second={"Clear requirements."} description={"Explore approved commodities and discuss the variety, quality, quantity and timing your business needs."} primary={{"label":"Discuss sourcing","href":"/contact?interest=buyer"}} secondary={{"label":"How sourcing works","href":"/how-it-works"}} image={"/site-images/Corn%20harvest_%20Unloading%20a%20bumper%20crop%20of%20corn%E2%80%A6.jpg"} note={"Catalogue entries do not confirm current stock."}/>>
 <section className="container public-section"><div className="public-section-intro"><span className="eyebrow">Product discovery</span><h2>Explore approved commodity information</h2><p>Only categories and commodities expressly published by authorized SmartHub staff appear below. No supplier identities, unverified inventory or invented prices are displayed.</p></div>
 <form method="get" action="/products" className="public-catalog-filters" role="search">
 <label htmlFor="catalog-search">Find a commodity<input id="catalog-search" name="q" maxLength={80} defaultValue={q} placeholder="Search published commodities"/></label>
 <label htmlFor="catalog-category">Category<select id="catalog-category" name="category" defaultValue={category}><option value="">All categories</option>{catalog.categories.map(c=><option key={c.slug} value={c.slug}>{c.name}</option>)}</select></label>
 <button className="action action-primary" type="submit">Search products</button>{(q||category)&&<Link href="/products" className="action action-outline">Clear filters</Link>}
 </form>
 {catalog.state!=="ready"?<div className="public-empty" role="status"><h3>Published catalogue is not connected yet</h3><p>SmartHub is preparing its approved catalogue. We cannot confirm stock or product availability at this time. Contact the team to discuss your requirement.</p><Link className="action action-outline" href="/contact?interest=buyer">Ask about sourcing</Link></div>:
 catalog.items.length?<div className="public-product-grid">{catalog.items.map(item=><article className="public-product-card" key={item.id}><div className="public-product-symbol" aria-hidden="true"><span>SH / Commodity reference</span><strong>{item.category?.name.slice(0,1)??"A"}</strong></div><div className="public-product-content"><p className="public-card-tag">{item.category?.name}</p><h3><Link href={`/products/${item.slug}`}>{item.name}</Link></h3><p>{item.description??"Details and sourcing terms are discussed during the request process."}</p><p className="public-product-disclaimer">Published product reference · Availability not confirmed</p><Link className="action action-outline" href={`/products/${item.slug}`}>View product details</Link></div></article>)}</div>:
 <div className="public-empty" role="status"><h3>No matching published products</h3><p>{q||category?"Try removing a filter or contact SmartHub about your requirements.":"No commodity records have been published yet. This is not an indication that real farmers have no produce."}</p><Link className="action action-outline" href="/contact?interest=buyer">Discuss a sourcing requirement</Link></div>}
 </section>
 <section className="catalog-guide"><div className="container public-section catalog-guide-grid"><div><SectionLead eyebrow="Category guide" title="Agricultural categories we are developing" description="These are examples of agricultural product families from the platform requirements, not live listings or current stock claims."/><div className="catalog-guide-list">{guidance.map((x,i)=><article key={x.title}><span aria-hidden="true">0{i+1}</span><div><h3>{x.title}</h3><p>Examples: {x.examples}</p></div></article>)}</div></div><EditorialPhoto visual="harvest" caption/></div></section>
 <section className="container public-section"><div className="public-cta-band"><div><h2>Need a specific commodity or variety?</h2><p>Tell SmartHub about the type, quantity, quality, required location and expected timing. A sourcing enquiry does not reserve stock or create an order.</p></div><Link href="/contact?interest=buyer" className="action action-primary">Discuss sourcing</Link></div></section>
 </div></PublicShell>;
}
