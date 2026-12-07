import Link from "next/link";
import {notFound} from "next/navigation";
import {z} from "zod";
import {PortalFrame,requirePortal} from "@/components/agriculture/portal-frame";
import {FarmForm} from "@/features/agriculture/forms";
import {StatusPill} from "@/components/dashboard/dashboard-ui";
export const dynamic="force-dynamic";
export default async function EditFarm({params,searchParams}:{params:Promise<{farmId:string}>;searchParams:Promise<{edit?:string}>}){
 const {account,db}=await requirePortal("FARMER");const {farmId}=await params;const query=await searchParams;if(!z.uuid().safeParse(farmId).success)notFound();
 const [farm,v]=await Promise.all([db.farm.findFirst({where:{id:farmId,farmerId:account.id}}),db.farmerVerification.findUnique({where:{farmerId:account.id}})]);
 if(!farm)notFound();const permitted=!v||["DRAFT","MORE_INFO_REQUIRED","REJECTED"].includes(v.status);
 return <PortalFrame role="FARMER" name={account.fullName} route="/farmer/kyc" title={farm.name}><Link href="/farmer/kyc">← My farms</Link>{query.edit==="1"&&permitted?<FarmForm farm={{id:farm.id,name:farm.name,state:farm.state,lga:farm.lga,community:farm.community,locationNote:farm.locationNote,areaHectares:farm.areaHectares?.toString(),latitude:farm.latitude?.toString(),longitude:farm.longitude?.toString()}}/>:<section className="buyer-panel"><div className="buyer-heading-row"><h2>Farm details</h2><StatusPill status={v?.status??"PROFILE_INCOMPLETE"}/></div><dl className="buyer-facts"><div><dt>State / FCT</dt><dd>{farm.state}</dd></div><div><dt>Local government area</dt><dd>{farm.lga}</dd></div><div><dt>Community</dt><dd>{farm.community??"Not recorded"}</dd></div><div><dt>Farm area</dt><dd>{farm.areaHectares?farm.areaHectares.toString()+" ha":"Not recorded"}</dd></div><div><dt>Private coordinates</dt><dd>{farm.latitude!==null&&farm.longitude!==null?farm.latitude.toString()+", "+farm.longitude.toString():"Not recorded"}</dd></div><div><dt>Location notes</dt><dd>{farm.locationNote??"Not recorded"}</dd></div></dl>{permitted?<Link className="action action-primary" href={"/farmer/kyc/"+farm.id+"?edit=1"}>Edit farm details</Link>:<Link className="action action-outline" href="/support?new=1&category=ACCOUNT">Request profile change</Link>}</section>}</PortalFrame>;
}
