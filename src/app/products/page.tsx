import Link from "next/link";
import Image from "next/image";
import {PageIntroduction} from "@/components/public/page-introduction";
import type {Metadata} from "next";
import {PublicShell} from "@/components/public-shell";
import {EditorialCTA,Eyebrow} from "@/components/public/editorial";
import {publicProducts,safeCatalogSearch} from "@/lib/public/catalog";
export const metadata:Metadata={title:"Agricultural Products in Nigeria",description:"Explore agricultural product categories and approved SmartHub Agrochain commodity information. Supply availability is verified separately."};
export const dynamic="force-dynamic";
const guidance=[{title:"Grains",examples:"Maize, rice, sorghum, millet"},{title:"Legumes",examples:"Soybeans, groundnuts, beans"},{title:"Roots & Tubers",examples:"Cassava, yam, sweet potato"}];
export default async function Products({searchParams}:{searchParams:Promise<{q?:string;category?:string}>}){
 const params=await searchParams;const q=safeCatalogSearch(params.q??"");const category=params.category??"";
 const catalog=await publicProducts(q,category);
 return <PublicShell><div className="editorial-catalog">
 <PageIntroduction variant={"catalog"} kicker={"Agricultural product discovery"} first={"Good produce."} second={"Clear requirements."} description={"Explore approved commodities and discuss the variety, quality, quantity and timing your business needs."} primary={{"label":"Discuss sourcing","href":"/contact?interest=buyer"}} secondary={{"label":"How sourcing works","href":"/how-it-works"}} image={"/site-images/Corn%20harvest_%20Unloading%20a%20bumper%20crop%20of%20corn%E2%80%A6.jpg"}/>
 <section id="catalogue" className="container public-section sh-catalog-discovery"><div className="public-section-intro"><span className="eyebrow">Product discovery</span><h2>Find what your business needs.</h2><p>Search published commodities by name or category, or discuss a specific sourcing requirement with our team.</p></div>
 <form method="get" action="/products" className="public-catalog-filters" role="search">
 <label htmlFor="catalog-search">Find a commodity<input id="catalog-search" name="q" maxLength={80} defaultValue={q} placeholder="Search published commodities"/></label>
 <label htmlFor="catalog-category">Category<select id="catalog-category" name="category" defaultValue={category}><option value="">All categories</option>{catalog.categories.map(c=><option key={c.slug} value={c.slug}>{c.name}</option>)}</select></label>
 <button className="action action-primary" type="submit">Search products</button>{(q||category)&&<Link href="/products" className="action action-outline">Clear filters</Link>}
 </form>
 {catalog.state!=="ready"?<div className="public-empty" role="status"><h3>Catalogue coming soon</h3><p>Published catalogue is not connected yet. Discuss your requirements with the sourcing team.</p><Link className="action action-outline" href="/contact?interest=buyer">Ask about sourcing</Link></div>:
 catalog.items.length?<div className="public-product-grid">{catalog.items.map(item=><article className="public-product-card" key={item.id}><div className="public-product-symbol" aria-hidden="true"><span>SH / Commodity reference</span><strong>{item.category?.name.slice(0,1)??"A"}</strong></div><div className="public-product-content"><p className="public-card-tag">{item.category?.name}</p><h3><Link href={`/products/${item.slug}`}>{item.name}</Link></h3><p>{item.description??"Details and sourcing terms are discussed during the request process."}</p><p className="public-product-disclaimer">Availability subject to review</p><Link className="action action-outline" href={`/products/${item.slug}`}>View product details</Link></div></article>)}</div>:
 <div className="public-empty" role="status"><h3>No matching published products</h3><p>{q||category?"Try removing a filter or contact SmartHub Agrochain about your requirements.":"No commodity records have been published yet."}</p><Link className="action action-outline" href="/contact?interest=buyer">Discuss a sourcing requirement</Link></div>}
 </section>
 <section className="sh-catalog-categories"><div className="container"><div className="sh-buy-head"><div><Eyebrow>Commodity guide</Eyebrow><h2>Explore by<br/><em>category.</em></h2></div><p>Discover product families and discuss the particular variety and quantity you need.</p></div><div className="sh-category-gallery">{guidance.map((g,i)=><Link href={"/products?category="+encodeURIComponent(catalog.categories.find(c=>c.name.toLowerCase()===g.title.toLowerCase())?.slug??"")+"#catalogue"} key={g.title} className="sh-category-photo" aria-label={"Explore "+g.title}><Image src={"/site-images/"+encodeURIComponent(["Grains.jpg","Legumes.jpg","Roots & tubers.jpg"][i])} alt={g.title} fill sizes="(max-width:800px) 92vw, 33vw" style={{objectFit:"cover"}}/><div><h3>{g.title}</h3><p>{g.examples}</p></div><span aria-hidden="true">↗</span></Link>)}</div><p className="sh-category-note">Examples of commodity families; availability is confirmed for each sourcing request.</p></div></section>
 <section className="sh-catalog-specs"><div className="container"><div className="sh-platform-section-head"><div><Eyebrow>Commodity specifications</Eyebrow><h2>More than<br/><em>a product name.</em></h2></div><p>Clear specifications help us evaluate suitable supply for your business.</p></div><div className="sh-catalog-spec-grid">{[
 ["Variety","Commodity type and preferred variety.","M12 21V10 M12 14C3 14 3 4 3 4c9 0 9 10 9 10 M12 11c0-7 9-8 9-8s1 8-9 8"],
 ["Quality & grade","Grade, moisture and inspection requirements.","M12 3l8 3v6c0 4-3 7-8 9-5-2-8-5-8-9V6z M8 12l3 3 5-6"],
 ["Quantity","Required volume and acceptable tolerances.","M12 3v18 M5 6h14 M5 6l-3 9h6z M19 6l-3 9h6z M7 21h10"],
 ["Packaging","Preferred packaging and handling.","M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10"],
 ["Storage conditions","Relevant storage and preservation needs.","M3 21V8l9-5 9 5v13 M7 21V12h10v9 M7 16h10"],
 ["Delivery requirements","Destination and preferred delivery window.","M2 6h13v12H2z M15 10h4l3 4v4h-7 M6 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4 M18 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4"]
 ].map(([title,copy,icon])=><article key={title}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icon}/></svg><h3>{title}</h3><p>{copy}</p></article>)}</div></div></section>
 <section className="container sh-buy-procurement sh-custom-source"><figure className="sh-buy-procurement-photo"><Image src="/site-images/Custom%20sourcing.jpg" alt="Agricultural sourcing and storage" fill sizes="(max-width:800px) 92vw, 50vw" style={{objectFit:"cover"}}/></figure><div className="sh-buy-copy"><Eyebrow>Custom sourcing</Eyebrow><h2>Looking for<br/><em>something specific?</em></h2><p>Tell us the commodity, quantity, quality and delivery requirements your business needs. Our team can consider your request, including products outside the published catalogue.</p><Link className="sh-journey-cta" href="/contact?interest=buyer">Request a commodity <span aria-hidden="true">↗</span></Link></div></section>
 <section className="container sh-home-faq"><div><Eyebrow>Product questions</Eyebrow><h2>Know before<br/><em>you source.</em></h2><p>Understand the essentials of agricultural sourcing.</p><Link href="/faq" className="editorial-inline-link">View all questions ↗</Link></div><div className="sh-faq-list">{[
 ["Does a listing guarantee availability?","No. Supply is reviewed for the specific quantity, quality and timing requested."],
 ["Is there a minimum order quantity?","Suitable quantities depend on the commodity and reviewed supply. Discuss your required volume with our sourcing team."],
 ["How is the price determined?","Applicable prices and commercial terms are presented through an official reviewed quotation."],
 ["Can I request a product outside the catalogue?","Yes. Submit your requirements for consideration by the sourcing team."],
 ["How is delivery arranged?","Delivery or collection arrangements are agreed for each sourcing case."]
 ].map(([q,a])=><details key={q}><summary>{q}<span aria-hidden="true"/></summary><div className="sh-faq-answer"><p>{a}</p></div></details>)}</div></section>
 <EditorialCTA eyebrow="Your next step" title="Need a specific commodity?" description="Tell us the type, quantity, quality, location and timing. An enquiry does not reserve stock or create an order." primary={{label:"Discuss sourcing",href:"/contact?interest=buyer"}} secondary={{label:"How it works",href:"/how-it-works"}}/>
 </div></PublicShell>;
}
