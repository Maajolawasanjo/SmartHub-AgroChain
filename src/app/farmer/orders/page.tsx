import {PortalFrame,requirePortal} from "@/components/agriculture/portal-frame";
import {FarmerAllocations,type Allocation} from "@/components/dashboard/farmer-allocations";
import type {Prisma,OrderStatus} from "@/generated/prisma/client";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
const groups:Record<string,OrderStatus[]>={PENDING_PAYMENT:["PENDING_PAYMENT"],ACTIVE:["PAYMENT_VERIFIED","PAYMENT_REVIEW","DELIVERY_REVIEW","FULFILLING"],COMPLETED:["COMPLETED"],CLOSED:["CANCELLED","EXPIRED"]};
const date=(value:Date|null)=>value?.toLocaleString("en-NG",{timeZone:"Africa/Lagos"})??null;
export default async function FarmerSupplyAllocations({searchParams}:{searchParams:Promise<{status?:string;q?:string;page?:string}>}){
 const {account,db}=await requirePortal("FARMER");const query=await searchParams;
 const selected=typeof query.status==="string"&&Object.hasOwn(groups,query.status)?query.status:"ALL";
 const q=typeof query.q==="string"?query.q.trim().slice(0,80):"";
 const page=Math.max(1,Math.min(500,Number.parseInt(typeof query.page==="string"?query.page:"1",10)||1));
 const owned={lot:{supply:{farmerId:account.id}}};
 const where:Prisma.OrderLineWhereInput={...owned,...(selected==="ALL"?{}:{order:{status:{in:groups[selected]}}}),...(q?{OR:[{order:{reference:{contains:q,mode:"insensitive"}}},{lot:{supply:{commodity:{name:{contains:q,mode:"insensitive"}}}}},{lot:{supply:{farm:{name:{contains:q,mode:"insensitive"}}}}}]}:{})};
 const [lines,total,counts]=await Promise.all([
 db.orderLine.findMany({where,orderBy:[{order:{createdAt:"desc"}},{id:"desc"}],skip:(page-1)*20,take:20,select:{id:true,quantity:true,unit:true,lot:{select:{supply:{select:{id:true,commodity:{select:{name:true}},farm:{select:{name:true}}}}}},order:{select:{reference:true,status:true,holdExpiresAt:true,createdAt:true}},reservation:{select:{status:true}},shipmentLines:{orderBy:{shipment:{createdAt:"asc"}},select:{id:true,quantity:true,shipment:{select:{reference:true,status:true,pickupAt:true,deliveredAt:true}},receiptLine:{select:{acceptedQuantity:true,shortageQuantity:true}}}},supplierAgreement:{select:{farmerId:true,status:true}},supplierObligation:{select:{farmerId:true,status:true}}}}),
 db.orderLine.count({where}),
 Promise.all(Object.values(groups).map(status=>db.orderLine.count({where:{...owned,order:{status:{in:status}}}})))
 ]);
 const rows:Allocation[]=lines.map(l=>({id:l.id,commodity:l.lot.supply.commodity.name,farm:l.lot.supply.farm.name,sourceId:l.lot.supply.id,reference:l.order.reference,status:l.order.status,quantity:l.quantity.toString(),unit:l.unit,reservation:l.reservation?.status??"UNCONFIRMED",holdUntil:date(l.order.holdExpiresAt)??"",created:date(l.order.createdAt)??"",shipments:l.shipmentLines.map(s=>({id:s.id,reference:s.shipment.reference,status:s.shipment.status,quantity:s.quantity.toString(),accepted:s.receiptLine?.acceptedQuantity.toString()??null,shortage:s.receiptLine?.shortageQuantity.toString()??null,pickup:date(s.shipment.pickupAt),delivered:date(s.shipment.deliveredAt)})),agreement:l.supplierAgreement?.farmerId===account.id?l.supplierAgreement.status:null,settlement:l.supplierObligation?.farmerId===account.id?l.supplierObligation.status:null}));
 return <PortalFrame role="FARMER" name={account.fullName} route="/farmer/orders" title="Supply allocations"><FarmerAllocations rows={rows} counts={counts} selected={selected} q={q} page={page} total={total}/></PortalFrame>;
}
