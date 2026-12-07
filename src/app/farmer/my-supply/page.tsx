import {FarmerSupplyOverview} from "@/components/dashboard/farmer-supply-overview";
import {PortalFrame,requirePortal} from "@/components/agriculture/portal-frame";
export const dynamic="force-dynamic";
export default async function MySupply(){
 const {account,db}=await requirePortal("FARMER");
 const [crops,supplies,waiting,drafts,approved,changes]=await Promise.all([
  db.farmerCrop.count({where:{farmerId:account.id}}),
  db.supplyDeclaration.count({where:{farmerId:account.id,status:{not:"WITHDRAWN"}}}),
  db.supplyDeclaration.count({where:{farmerId:account.id,status:"PENDING_REVIEW"}}),
  db.supplyDeclaration.count({where:{farmerId:account.id,status:"DRAFT"}}),
  db.supplyDeclaration.count({where:{farmerId:account.id,status:"APPROVED"}}),
  db.supplyDeclaration.count({where:{farmerId:account.id,status:{in:["MORE_INFO_REQUIRED","REJECTED"]}}}),
 ]);

 return <PortalFrame role="FARMER" name={account.fullName} route="/farmer/my-supply" title="My Supply" subtitle="Manage growing crops, physically available produce, drafts and review status separately.">
  <FarmerSupplyOverview counts={[crops,supplies,drafts,waiting,approved,changes]}/>
 </PortalFrame>;
}
