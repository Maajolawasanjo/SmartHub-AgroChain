import Link from "next/link";
import {CommodityDetail} from "@/components/dashboard/commodity-detail";
import {notFound} from "next/navigation";
import {DashboardFrame} from "@/components/dashboard/dashboard-frame";
import {WorkspaceEmpty} from "@/components/dashboard/dashboard-ui";
import {requireBuyerPage,buyerMembership} from "@/server/buyer/guard";
import {publicProduct,publicProducts} from "@/lib/public/catalog";
import {BuyerSpecificationForm} from "@/features/buyer/forms";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default async function BuyerProductDetail({params}:{params:Promise<{slug:string}>}){
 const {account,db}=await requireBuyerPage();const {slug}=await params;const product=await publicProduct(slug);
 if(product.state==="invalid"||(product.state==="ready"&&!product.item))notFound();
 const [member,related]=await Promise.all([buyerMembership(db,account.id),product.item?.category?publicProducts("",product.item.category.slug):Promise.resolve({items:[]})]);
 return <DashboardFrame role="BUYER" name={account.fullName} title={product.item?.name??"Commodity details"}>
 <p className="buyer-back"><Link href="/dashboard/products">← All Products & Supply</Link></p>
 {product.state!=="ready"||!product.item?<WorkspaceEmpty title="Product information is unavailable" description="We cannot load this published commodity at the moment. Please try again later." href="/dashboard/products" action="Return to products"/>:<>
 <CommodityDetail name={product.item.name} category={product.item.category?.name??"Agricultural commodity"} description={product.item.description} types={product.item.types} specifications={product.item.specifications} requestHref={"/dashboard/requests/new?commodityId="+product.item.id} related={related.items.filter(i=>i.id!==product.item?.id).slice(0,3).map(i=>({name:i.name,category:i.category?.name??"Agricultural commodity",href:"/dashboard/products/"+i.slug}))}/>
 <section className="buyer-panel"><h2>Save a sourcing template</h2><p className="buyer-muted">Store your preferred quantity, specification and region for future sourcing requests. This does not submit a request or reserve stock.</p>{member&&["OWNER","EDITOR"].includes(member.role)?<BuyerSpecificationForm commodity={{id:product.item.id,name:product.item.name}} types={product.item.types} specifications={product.item.specifications}/>:<p className="buyer-note">Complete your business profile before saving sourcing templates. <Link href="/dashboard/settings">Set up your business</Link>.</p>}</section>
 </>}
 </DashboardFrame>;
}
