import Link from "next/link";
import {notFound} from "next/navigation";
import {z} from "zod";
import {DashboardFrame} from "@/components/dashboard/dashboard-frame";
import {WorkspaceTable,StatusPill} from "@/components/dashboard/dashboard-ui";
import {requireBuyerPage,buyerMembership} from "@/server/buyer/guard";
import {BuyerQuoteDecision} from "@/features/commerce/commerce-actions";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default async function BuyerQuoteDetail({params}:{params:Promise<{id:string}>}){
 const {account,db}=await requireBuyerPage();const {id}=await params;if(!z.uuid().safeParse(id).success)notFound();
 const member=await buyerMembership(db,account.id);if(!member)notFound();
 const quote=await db.quotation.findFirst({where:{id,request:{organizationId:member.organizationId},status:{in:["ISSUED","ACCEPTED","DECLINED","EXPIRED"]}},include:{request:{select:{reference:true}},order:{select:{id:true,reference:true,status:true}}}});
 if(!quote)notFound();
 const revision=await db.quoteRevision.findUnique({where:{quoteId_number:{quoteId:id,number:quote.currentRevision}},include:{lines:true}});
 if(!revision||!revision.issuedAt)notFound();
 const expired=revision.validUntil.getTime()<=Date.now();
 return <DashboardFrame role="BUYER" name={account.fullName} title="Quotation details">
 <p className="buyer-back"><Link href="/dashboard/quotes">← All quotations</Link></p>
 <section className="buyer-panel"><div className="buyer-heading-row"><h2>Commercial offer</h2><StatusPill status={expired&&quote.status==="ISSUED"?"EXPIRED":quote.status}/></div>
 <dl className="sh-quote-meta"><div><dt>Request reference</dt><dd>{quote.request.reference}</dd></div><div><dt>Revision</dt><dd>{quote.currentRevision}</dd></div><div><dt>Issued</dt><dd>{revision.issuedAt.toLocaleDateString("en-NG")}</dd></div><div><dt>Valid until</dt><dd>{revision.validUntil.toLocaleString("en-NG")}</dd></div></dl>
 <WorkspaceTable caption="Quoted commodities" columns={["Commodity","Quantity","Unit price","Total"]}>{revision.lines.map(l=><tr key={l.id}><td>{l.description}</td><td>{l.quantity.toString()} {l.unit}</td><td>₦{l.unitPriceNgn.toString()}</td><td>₦{l.totalNgn.toString()}</td></tr>)}</WorkspaceTable><div className="sh-quote-total"><span>Quoted total · {revision.currency}</span><strong>₦{revision.totalNgn.toString()}</strong></div><h3>Commercial terms</h3><p className="sh-quote-terms">{revision.terms}</p>
 </section>
 {quote.status==="ISSUED"&&!expired?<BuyerQuoteDecision id={id} version={quote.version} owner={member.role==="OWNER"}/>:<section className="buyer-note">{expired&&quote.status==="ISSUED"?"This quotation has expired. Contact SmartHub Agrochain for a revised offer.":"Recorded decision: "+quote.status.toLowerCase()+"."}</section>}
 <section className="sh-request-actions"><Link className="action action-outline" href={"/dashboard/requests"}>View requests</Link><Link className="action action-outline" href={"/support?"+new URLSearchParams({new:"1",category:"SOURCING",subject:"Quotation "+quote.request.reference})}>Ask about this quotation</Link>{quote.order?<Link className="action action-primary" href={"/dashboard/orders/"+quote.order.id}>View order {quote.order.reference}</Link>:quote.status==="ACCEPTED"?<p className="buyer-note">SmartHub Agrochain is awaiting order confirmation. No payment is due until an order is created.</p>:null}</section>
 </DashboardFrame>;
}
