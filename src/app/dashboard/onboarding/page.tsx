import {redirect} from "next/navigation";
import {requireBuyerPage,buyerMembership} from "@/server/buyer/guard";
import {buyerProfileCompletion} from "@/lib/buyer/profile";
import {Onboarding} from "@/features/auth/components/onboarding";
export const dynamic="force-dynamic";
export const metadata={robots:{index:false,follow:false}};
export default async function Page(){const {account,db}=await requireBuyerPage();const member=await buyerMembership(db,account.id);const org=member?.organization;if(buyerProfileCompletion(org).complete||member&&(!["OWNER","EDITOR"].includes(member.role)||["PENDING_REVIEW","VERIFIED"].includes(member.organization.verificationStatus)))redirect("/dashboard?setup=later");return <Onboarding role="buyer" initial={{businessName:org?.businessName??"",businessType:org?.businessType??"",registrationNumber:org?.registrationNumber??"",contactName:org?.contactName??account.fullName,contactEmail:org?.contactEmail??account.email,contactPhone:org?.contactPhone??account.phone,state:org?.state??"",city:org?.city??"",addressLine:org?.addressLine??"",preferredContactMethod:org?.preferredContactMethod??"EMAIL",expectedUpdatedAt:org?.updatedAt.toISOString()??""}}/>;}
