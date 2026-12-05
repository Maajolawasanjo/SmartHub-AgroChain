import {BuyerProductCard} from "@/components/dashboard/buyer-product-card";
import {WorkspaceIcon} from "@/components/dashboard/icons";
import {DashboardFrame} from "@/components/dashboard/dashboard-frame";
import {WorkspaceEmpty} from "@/components/dashboard/dashboard-ui";
import {requireBuyerPage} from "@/server/buyer/guard";
import {publicProducts,safeCatalogSearch} from "@/lib/public/catalog";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default async function BuyerProducts({searchParams}:{searchParams:Promise<{q?:string;category?:string;sort?:string}>}){
 const {account}=await requireBuyerPage();const params=await searchParams;const q=safeCatalogSearch(params.q??"");const category=(params.category??"").slice(0,90);
 const catalog=await publicProducts(q,category);const sort=params.sort??"az";const items=[...catalog.items].sort((a,b)=>sort==="za"?b.name.localeCompare(a.name):a.name.localeCompare(b.name));
 return <DashboardFrame role="BUYER" name={account.fullName} title="Products & Supply">
 <form className="sh-catalog-toolbar" action="/dashboard/products" method="get" role="search"><div className="sh-catalog-search"><WorkspaceIcon name="search" size={18}/><input aria-label="Search products" name="q" maxLength={80} defaultValue={q} placeholder="Search products..."/></div><select aria-label="Category" name="category" defaultValue={category}><option value="">All categories</option>{catalog.categories.map(c=><option value={c.slug} key={c.slug}>{c.name}</option>)}</select><select name="sort" aria-label="Sort products" defaultValue={sort}><option value="az">Name A–Z</option><option value="za">Name Z–A</option></select><button type="submit" className="action action-outline">Apply</button>{catalog.state==="ready"&&<span className="sh-catalog-count">{catalog.items.length} products shown</span>}</form>
 {catalog.state!=="ready"?<WorkspaceEmpty title="Catalogue unavailable" description="Please try again later." href="/support" action="Contact support"/>:catalog.items.length?<div className="sh-catalog-grid">{items.map(c=><BuyerProductCard key={c.id} name={c.name} description={c.description} types={c.types.map(t=>t.name)} specifications={c.specifications.map(s=>s.name)} category={c.category?.name??"Agricultural commodity"} detailHref={"/dashboard/products/"+c.slug} requestHref={"/dashboard/requests/new?commodityId="+c.id}/>)}</div>:<WorkspaceEmpty title="No matching products" description="Try another search or category." href="/dashboard/products" action="Clear filters"/>}
 </DashboardFrame>;
}
