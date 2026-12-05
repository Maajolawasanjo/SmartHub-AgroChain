import Link from "next/link";
import {WorkspaceIcon} from "./icons";
const descriptions:Record<string,string>={"maize":"Food processing, milling and animal feed.","rice":"Commercial food processing and distribution.","soybeans":"Oil extraction, food processing and animal feed.","sesame seeds":"Oil extraction and food ingredient sourcing.","cassava":"Starch, flour and other processing requirements.","ginger":"Spice processing and food manufacturing."};
export function commoditySummary(name:string,description?:string|null){return description?.trim()||descriptions[name.toLowerCase()]||"Commercial agricultural sourcing.";}
export function ProductImage({category,name="",imageUrl}:{category:string;name?:string;imageUrl?:string|null}){
 const key=name.toLowerCase().trim().replaceAll(" ","-");const known=["maize","rice","soybeans","sesame-seeds","cassava","ginger"].includes(key);
 const src=imageUrl||(known?"/commodity-images/"+key+".jpg":null);
 return <div className="sh-catalog-image">{src?<img src={src} alt={name?name+" commodity":category} loading="lazy"/>:<div className="sh-catalog-fallback"><WorkspaceIcon name="leaf" size={30}/><small>Image unavailable</small></div>}</div>;
}
export function BuyerProductCard({name,category,description,detailHref,requestHref}:{name:string;category:string;description?:string|null;types?:string[];specifications?:string[];detailHref:string;requestHref:string}){return <article className="sh-catalog-card"><Link href={detailHref} aria-label={"View "+name}><ProductImage name={name} category={category}/></Link><div className="sh-catalog-card-body"><small>{category}</small><h2><Link href={detailHref}>{name}</Link></h2><p className="sh-catalog-summary">{commoditySummary(name,description)}</p><span className="sh-availability"><i/> Available on request</span><div className="sh-catalog-actions"><Link href={requestHref} className="sh-catalog-request">Request quote</Link></div></div></article>;}
