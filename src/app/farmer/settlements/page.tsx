import {PortalFrame,requirePortal} from "@/components/agriculture/portal-frame";
import {FarmerSettlements} from "@/components/dashboard/farmer-settlements";
import {BankDetailsForm,SupplierDecisionForm} from "@/features/settlements/settlement-actions";
import {listSupportedBanks} from "@/server/settlements/paystack-transfers";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
const money=(v:bigint)=>"₦"+(v/BigInt(100)).toLocaleString("en-NG")+"."+(v%BigInt(100)).toString().padStart(2,"0");
const date=(v:Date|null)=>v?.toLocaleString("en-NG",{timeZone:"Africa/Lagos"})??null;
const statuses=["PENDING_APPROVAL","APPROVED","TRANSFER_PENDING","SETTLED","REVIEW_REQUIRED"] as const;
export default async function FarmerSettlementPage(){
 const {account,db}=await requirePortal("FARMER");
 const [bank,agreements,payables,banks,summary]=await Promise.all([
  db.farmerPayoutAccount.findUnique({where:{farmerId:account.id},select:{accountLast4:true,bankCode:true,accountName:true,status:true,verifiedAt:true}}),
  db.supplierAgreement.findMany({where:{farmerId:account.id},orderBy:{updatedAt:"desc"},take:60,select:{id:true,unitPriceNgn:true,note:true,status:true,version:true,orderLine:{select:{quantity:true,unit:true,description:true,order:{select:{reference:true}}}}}}),
  db.supplierObligation.findMany({where:{farmerId:account.id},orderBy:{createdAt:"desc"},take:60,select:{id:true,quantity:true,amountMinor:true,currency:true,status:true,orderLine:{select:{description:true,unit:true,order:{select:{reference:true}}}},attempts:{orderBy:{createdAt:"desc"},take:1,select:{reference:true,status:true,verifiedAt:true}}}}),
  listSupportedBanks().catch(()=>[] as {code:string;name:string}[]),
  db.supplierObligation.groupBy({by:["status"],where:{farmerId:account.id,currency:"NGN"},_sum:{amountMinor:true}})
 ]);
 return <PortalFrame role="FARMER" name={account.fullName} route="/farmer/settlements" title="Supply payments & settlements">
 <FarmerSettlements totals={statuses.map(s=>money(summary.find(x=>x.status===s)?._sum.amountMinor??BigInt(0)))} bank={bank?{name:bank.accountName,last4:bank.accountLast4,bank:banks.find(b=>b.code===bank.bankCode)?.name??bank.bankCode,status:bank.status,verified:date(bank.verifiedAt)??""}:null} bankForm={<BankDetailsForm banks={banks}/>} offers={agreements.map(a=>({id:a.id,commodity:a.orderLine.description,reference:a.orderLine.order.reference,quantity:a.orderLine.quantity.toString()+" "+a.orderLine.unit,unitPrice:"₦"+a.unitPriceNgn.toString()+" / "+a.orderLine.unit,note:a.note,status:a.status,version:a.version,action:a.status==="PROPOSED"?<SupplierDecisionForm id={a.id} version={a.version}/>:undefined}))} records={payables.map(p=>({id:p.id,commodity:p.orderLine.description,reference:p.orderLine.order.reference,quantity:p.quantity.toString()+" "+p.orderLine.unit,amount:money(p.amountMinor)+" "+p.currency,status:p.status,attempt:p.attempts[0]?.status??null,transferReference:p.attempts[0]?.reference??null,verified:date(p.attempts[0]?.verifiedAt??null)}))}/>
 <p className="agro-hint">Showing up to 60 recent offers and 60 recent settlement obligations. Summary amounts include all recorded NGN obligations belonging to your account.</p>
 </PortalFrame>;
}
