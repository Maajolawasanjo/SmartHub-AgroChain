import {FarmerOverview} from "@/components/dashboard/farmer-overview";

import {PortalFrame,requirePortal} from "@/components/agriculture/portal-frame";
export const dynamic="force-dynamic";

export default async function FarmerDashboard(){
 const {account,db}=await requirePortal("FARMER");
 const today=new Date();
 const harvestDay=new Date(today.toISOString().slice(0,10)+"T00:00:00.000Z");
 const [verification,farms,crops,supplies,approved,pending,activeTransactions,matchedOpportunities,settlements,recent,needsChanges,nextHarvest]=await Promise.all([
  db.farmerVerification.findUnique({where:{farmerId:account.id}}),
  db.farm.count({where:{farmerId:account.id}}),
  db.farmerCrop.count({where:{farmerId:account.id}}),
  db.supplyDeclaration.count({where:{farmerId:account.id,status:{not:"WITHDRAWN"}}}),
  db.supplyDeclaration.count({where:{farmerId:account.id,status:"APPROVED"}}),
  db.supplyDeclaration.count({where:{farmerId:account.id,status:"PENDING_REVIEW"}}),
  // Count distinct active orders with this farmer's actual reserved supply, never invitations as orders.
  db.order.count({where:{lines:{some:{lot:{supply:{farmerId:account.id}}}},OR:[
   {status:"PENDING_PAYMENT",holdExpiresAt:{gt:today}},
   {status:{in:["PAYMENT_VERIFIED","PAYMENT_REVIEW","DELIVERY_REVIEW","FULFILLING"]}}
  ]}}),
  // Only open, eligible Operations invitations count as actionable matched opportunities.
  db.matchProposal.count({where:{supply:{farmerId:account.id},status:"INVITED",requestLine:{request:{status:"SOURCING_IN_PROGRESS"}},OR:[{responseDueAt:null},{responseDueAt:{gt:today}}]}}),
  db.supplierObligation.count({where:{farmerId:account.id,status:{in:["PENDING_APPROVAL","APPROVED","TRANSFER_PENDING","REVIEW_REQUIRED"]}}}),
  db.supplyDeclaration.findMany({where:{farmerId:account.id,status:{not:"WITHDRAWN"}},orderBy:{updatedAt:"desc"},take:5,include:{commodity:{select:{name:true}}}}),
  db.supplyDeclaration.count({where:{farmerId:account.id,status:{in:["MORE_INFO_REQUIRED","REJECTED"]}}}),
  db.farmerCrop.findFirst({where:{farmerId:account.id,expectedHarvestAt:{gte:harvestDay},stage:{notIn:["HARVESTED","INACTIVE"]}},orderBy:{expectedHarvestAt:"asc"},select:{expectedHarvestAt:true,commodity:{select:{name:true}}}}),
 ]);

 const status=verification?.status||"PROFILE_INCOMPLETE";
 const primary=farms===0?{label:"Complete Your Profile",href:"/farmer/onboarding"}:
  status==="MORE_INFO_REQUIRED"||status==="REJECTED"?{label:"Update Your Profile",href:"/farmer/kyc"}:
  status==="PENDING_REVIEW"?{label:"View Verification Status",href:"/farmer/kyc"}:
  status!=="VERIFIED"?{label:"Submit for Verification",href:"/farmer/kyc"}:
  crops===0?{label:"Add Your First Crop",href:"/farmer/my-supply/crops/new"}:
  supplies===0?{label:"Add Available Supply",href:"/farmer/my-supply/available/new"}:
  {label:"View My Supply",href:"/farmer/my-supply"};
 const attention:{label:string;description:string;href:string}[]=[];
 if(status!=="VERIFIED")attention.push({label:status==="PENDING_REVIEW"?"Verification pending":"Farm verification",description:status==="PENDING_REVIEW"?"Your details are awaiting review.":"Complete or update your verification details.",href:"/farmer/kyc"});
 if(needsChanges)attention.push({label:needsChanges+" supply record(s) need attention",description:"Review the feedback and make the required corrections.",href:"/farmer/my-supply/review-status"});
 if(matchedOpportunities)attention.push({label:matchedOpportunities+" new opportunities",description:"Review invitations awaiting your response.",href:"/farmer/opportunities"});
 return <PortalFrame role="FARMER" name={account.fullName} route="/farmer" title="Dashboard"><FarmerOverview name={account.fullName} counts={[approved,matchedOpportunities,activeTransactions,settlements]} recent={recent.map(s=>({id:s.id,commodity:s.commodity.name,quantity:s.quantity.toString(),unit:s.unit,status:s.status,updated:s.updatedAt.toLocaleDateString("en-NG")}))} attention={attention} primary={primary} nextHarvest={nextHarvest?.expectedHarvestAt?{commodity:nextHarvest.commodity.name,date:nextHarvest.expectedHarvestAt.toLocaleDateString("en-NG",{timeZone:"UTC"})}:null}/></PortalFrame>;
}
