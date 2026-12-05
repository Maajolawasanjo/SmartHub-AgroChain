import Link from "next/link";
import {PortalFrame,requirePortal} from "@/components/agriculture/portal-frame";
import {FarmerFarmOverview} from "@/components/dashboard/farmer-farm-overview";
import {FarmForm,VerificationSubmit} from "@/features/agriculture/forms";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default async function FarmerKyc({searchParams}:{searchParams:Promise<{new?:string}>}){
 const {account,db}=await requirePortal("FARMER");const params=await searchParams;
 const [farms,verification]=await Promise.all([db.farm.findMany({where:{farmerId:account.id},orderBy:{createdAt:"desc"}}),db.farmerVerification.findUnique({where:{farmerId:account.id},include:{events:{orderBy:{createdAt:"desc"},take:20}}})]);
 const status=verification?.status??"PROFILE_INCOMPLETE";const editable=!verification||["DRAFT","MORE_INFO_REQUIRED","REJECTED"].includes(status);
 return <PortalFrame role="FARMER" route="/farmer/kyc" name={account.fullName} title="My farm">
 {params.new==="1"&&editable?<><Link href="/farmer/kyc">← My farms</Link><FarmForm/></>:<><FarmerFarmOverview farms={farms.map(f=>({id:f.id,name:f.name,state:f.state,lga:f.lga,community:f.community,locationNote:f.locationNote,created:f.createdAt.toLocaleDateString("en-NG")}))} review={{status,submitted:verification?.submittedAt?.toLocaleString("en-NG")??null,reviewed:verification?.reviewedAt?.toLocaleString("en-NG")??null,feedback:verification?.feedback??null,events:verification?.events.map(e=>({id:e.id,status:e.status,date:e.createdAt.toLocaleString("en-NG"),note:e.note}))??[]}} editable={editable} submitForm={editable?<VerificationSubmit eligible={farms.length>0}/>:undefined}/><section className="buyer-panel"><div className="buyer-heading-row"><h2>Contact information</h2><Link href="/account/profile" className="sh-overview-link">Personal profile →</Link></div><dl className="buyer-facts"><div><dt>Name</dt><dd>{account.fullName}</dd></div><div><dt>Email</dt><dd>{account.email}</dd></div><div><dt>Phone</dt><dd>{account.phone}</dd></div></dl></section></>}
 </PortalFrame>;
}
