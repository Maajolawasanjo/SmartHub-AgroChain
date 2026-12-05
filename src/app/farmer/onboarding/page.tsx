import {redirect} from "next/navigation";
import {requirePortal} from "@/components/agriculture/portal-frame";
import {Onboarding} from "@/features/auth/components/onboarding";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default async function Page(){const {account,db}=await requirePortal("FARMER");if(await db.farm.count({where:{farmerId:account.id}}))redirect("/farmer");const verification=await db.farmerVerification.findUnique({where:{farmerId:account.id}});if(verification&&["PENDING_REVIEW","VERIFIED"].includes(verification.status))redirect("/farmer?setup=later");return <Onboarding role="farmer" initial={{name:account.farmName??"",state:account.state??"",lga:"",community:"",locationNote:""}}/>;}
