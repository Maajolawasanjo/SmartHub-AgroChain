import "server-only";
import { PublicError } from "@/server/auth/http";
import { requireActor } from "./policies";
import { cropInput, cropUpdateInput, farmInput, supplyInput, supplyWithdrawalInput, commodityInput } from "./validators";
import { z } from "zod";
import type {Prisma} from "@/generated/prisma/client";
import {publishInboxEvent} from "@/server/communications/inbox";
async function lockFarmer(tx:Prisma.TransactionClient,id:string){await tx.$queryRaw`SELECT "id" FROM "app_accounts" WHERE "id" = ${id}::uuid FOR UPDATE`;const actor=await tx.account.findUnique({where:{id},select:{role:true,status:true}});if(actor?.role!=="FARMER"||actor.status!=="ACTIVE")throw new PublicError(403,"Farmer access changed.");}
async function notifyVerification(tx:Prisma.TransactionClient,farmerId:string,id:string,eventId:string){const staff=await tx.account.findMany({where:{role:{in:["OPERATIONS","SUPER_ADMIN"]},status:"ACTIVE"},select:{id:true}});await publishInboxEvent(tx,{eventKey:"farmer-verification:"+eventId,eventType:"FARMER_VERIFICATION_SUBMITTED",actorId:farmerId,subjectId:id,recipients:staff.map(s=>({accountId:s.id,category:"PROCUREMENT",title:"Farm verification submitted",body:"A farmer profile is awaiting review.",actionPath:"/operations/verification/"+id}))});}

const dateOrNull=(value:string|undefined)=>value?new Date(`${value}T00:00:00.000Z`):null;

export async function createFarm(input:unknown){
  const {account,db}=await requireActor("FARMER");
  const value=farmInput.parse(input);
  return db.$transaction(async tx=>{await lockFarmer(tx,account.id);
  const verification=await tx.farmerVerification.findUnique({where:{farmerId:account.id}});
  if(verification && ["PENDING_REVIEW","VERIFIED"].includes(verification.status))
    throw new PublicError(409,"Your verification is already pending or approved. Ask Operations before adding another farm.");
  const farm=await tx.farm.create({data:{farmerId:account.id,...value}});
  await tx.auditEvent.create({data:{actorId:account.id,action:"FARM_CREATED",subjectId:farm.id}});
  return {id:farm.id};
  });
}
export async function updateFarm(id:string,input:unknown){
  const {account,db}=await requireActor("FARMER");
  z.uuid().parse(id);const value=farmInput.parse(input);
  return db.$transaction(async tx=>{await lockFarmer(tx,account.id);
  const v=await tx.farmerVerification.findUnique({where:{farmerId:account.id}});
  if(v && !(["DRAFT","MORE_INFO_REQUIRED","REJECTED"] as string[]).includes(v.status))
    throw new PublicError(409,"Farm changes are locked while verification is pending or approved. Contact Operations.");
  if(value.areaHectares!==null&&await tx.farmerCrop.count({where:{farmId:id,farmerId:account.id,cultivationHectares:{gt:value.areaHectares}}}))throw new PublicError(409,"Farm area cannot be smaller than a recorded crop area.");
  const changed=await tx.farm.updateMany({where:{id,farmerId:account.id},data:value});
  if(changed.count!==1)throw new PublicError(404,"Farm not found.");
  await tx.auditEvent.create({data:{actorId:account.id,action:"FARM_UPDATED",subjectId:id}});
  return {id};
  });
}
export async function submitFarmerVerification(){
  const {account,db}=await requireActor("FARMER");
  const now=new Date();
  return db.$transaction(async tx=>{
    await lockFarmer(tx,account.id);
    if(!await tx.farm.count({where:{farmerId:account.id}}))throw new PublicError(409,"Add your farm details before requesting verification.");
    const existing=await tx.farmerVerification.findUnique({where:{farmerId:account.id}});
    if(existing){
      if(!(["DRAFT","MORE_INFO_REQUIRED","REJECTED"] as string[]).includes(existing.status))throw new PublicError(409,"This verification case cannot be resubmitted in its current status.");
      const updated=await tx.farmerVerification.updateMany({where:{id:existing.id,status:existing.status},data:{status:"PENDING_REVIEW",submittedAt:now,feedback:null,reviewedAt:null,reviewedById:null}});
      if(updated.count!==1)throw new PublicError(409,"Verification changed. Refresh and try again.");
      const event=await tx.farmerVerificationEvent.create({data:{verificationId:existing.id,actorId:account.id,status:"PENDING_REVIEW"}});await notifyVerification(tx,account.id,existing.id,event.id);
      return {id:existing.id};
    }
    const v=await tx.farmerVerification.create({data:{farmerId:account.id,status:"PENDING_REVIEW",submittedAt:now}});
    const event=await tx.farmerVerificationEvent.create({data:{verificationId:v.id,actorId:account.id,status:"PENDING_REVIEW"}});await notifyVerification(tx,account.id,v.id,event.id);
    return {id:v.id};
  });
}
export async function createCrop(input:unknown){
  const {account,db}=await requireActor("FARMER");
  const value=cropInput.parse(input);
  return db.$transaction(async tx=>{
  await lockFarmer(tx,account.id);
  const farm=await tx.farm.findFirst({where:{id:value.farmId,farmerId:account.id}});
  if(!farm)throw new PublicError(404,"Farm not found.");
  if(farm.areaHectares!==null&&value.cultivationHectares!==null&&value.cultivationHectares>Number(farm.areaHectares))throw new PublicError(400,"Cultivation area exceeds farm area.");
  if(!await tx.commodity.findFirst({where:{id:value.commodityId,active:true}}))throw new PublicError(400,"Select an active supported commodity.");
  const crop=await tx.farmerCrop.create({data:{farmerId:account.id,farmId:value.farmId,commodityId:value.commodityId,
    variety:value.variety||null,stage:value.stage,plantingDate:dateOrNull(value.plantingDate),expectedHarvestAt:dateOrNull(value.expectedHarvestAt),
    estimatedQuantity:value.estimatedQuantity||null,estimatedUnit:value.estimatedUnit||null,cultivationHectares:value.cultivationHectares,plantingSeason:value.plantingSeason||null,actualHarvestAt:dateOrNull(value.actualHarvestAt),actualHarvestQuantity:value.actualHarvestQuantity,actualHarvestUnit:value.actualHarvestUnit||null,notes:value.notes||null}});
  await tx.auditEvent.create({data:{actorId:account.id,action:"CROP_CREATED",subjectId:crop.id}});
  return {id:crop.id};
  });
}
// Crop records are estimates/progress only. Editing one never creates or alters physical stock.
export async function updateCrop(id:string,input:unknown){
  const {account,db}=await requireActor("FARMER");
  z.string().uuid().parse(id);
  const value=cropUpdateInput.parse(input);
  return db.$transaction(async tx=>{
    await lockFarmer(tx,account.id);
    const existing=await tx.farmerCrop.findFirst({where:{id,farmerId:account.id},include:{farm:true}});
    if(!existing)throw new PublicError(404,"Crop not found.");
    if(existing.farm.areaHectares!==null&&value.cultivationHectares!==null&&value.cultivationHectares>Number(existing.farm.areaHectares))throw new PublicError(400,"Cultivation area exceeds farm area.");
    if(existing.updatedAt.getTime()!==new Date(value.updatedAt).getTime())
      throw new PublicError(409,"This crop was changed elsewhere. Reload before saving your edits.");
    // A crop with declared physical supply cannot be reset to an unharvested stage.
    if(["PLANNED","GROWING"].includes(value.stage) &&
      await tx.supplyDeclaration.count({where:{cropId:id,farmerId:account.id,status:{not:"WITHDRAWN"}}}))
      throw new PublicError(409,"This crop is linked to a supply declaration. Its harvested stage cannot be reversed.");
    const changed=await tx.farmerCrop.updateMany({where:{id,farmerId:account.id,updatedAt:existing.updatedAt},data:{
      variety:value.variety||null,stage:value.stage,plantingDate:dateOrNull(value.plantingDate),
      expectedHarvestAt:dateOrNull(value.expectedHarvestAt),estimatedQuantity:value.estimatedQuantity||null,
      estimatedUnit:value.estimatedUnit||null,cultivationHectares:value.cultivationHectares,plantingSeason:value.plantingSeason||null,actualHarvestAt:dateOrNull(value.actualHarvestAt),actualHarvestQuantity:value.actualHarvestQuantity,actualHarvestUnit:value.actualHarvestUnit||null,notes:value.notes||null,
    }});
    if(changed.count!==1)throw new PublicError(409,"This crop changed while you were editing. Reload and try again.");
    await tx.auditEvent.create({data:{actorId:account.id,action:"CROP_UPDATED",subjectId:id}});
    return {id};
  });
}

async function validateSupplyLinks(db:Prisma.TransactionClient,farmerId:string,value:ReturnType<typeof supplyInput.parse>){
  const farm=await db.farm.findFirst({where:{id:value.farmId,farmerId}});
  if(!farm)throw new PublicError(404,"Farm not found.");
  const commodity=await db.commodity.findFirst({where:{id:value.commodityId,active:true}});
  if(!commodity)throw new PublicError(400,"Select an active supported commodity.");
  if(value.cropId){
    const crop=await db.farmerCrop.findFirst({where:{id:value.cropId,farmerId,farmId:farm.id,commodityId:commodity.id}});
    if(!crop)throw new PublicError(400,"The selected crop must belong to this farmer, farm and commodity.");
  }
}
async function notifySupplyStaff(tx:Prisma.TransactionClient,farmerId:string,id:string,eventId:string,action:"submitted"|"withdrawn"="submitted"){
 const staff=await tx.account.findMany({where:{role:{in:["OPERATIONS","SUPER_ADMIN"]},status:"ACTIVE"},select:{id:true}});
 await publishInboxEvent(tx,{eventKey:"supply:"+eventId,eventType:action==="submitted"?"SUPPLY_SUBMITTED":"SUPPLY_WITHDRAWN",actorId:farmerId,subjectId:id,recipients:staff.map(s=>({accountId:s.id,category:"PROCUREMENT",title:action==="submitted"?"Supply declaration submitted":"Supply declaration withdrawn",body:action==="submitted"?"Physical produce is awaiting review.":"The farmer withdrew this pending case.",actionPath:"/operations/supply/"+id}))});
}
export async function createSupply(input:unknown){
  const {account,db}=await requireActor("FARMER");
  const value=supplyInput.parse(input);
  const supply=await db.$transaction(async tx=>{
  await lockFarmer(tx,account.id);
  await validateSupplyLinks(tx,account.id,value);
  if(value.action==="submit"){
    const v=await tx.farmerVerification.findUnique({where:{farmerId:account.id}});
    if(v?.status!=="VERIFIED")throw new PublicError(409,"Complete farmer verification before submitting supply for review. You can save a draft now.");
  }
    const s=await tx.supplyDeclaration.create({data:{farmerId:account.id,farmId:value.farmId,cropId:value.cropId||null,commodityId:value.commodityId,
      variety:value.variety||null,quantity:value.quantity,unit:value.unit,packaging:value.packaging||null,
      harvestDate:dateOrNull(value.harvestDate),reportedCondition:value.reportedCondition,
      storageNote:value.storageNote||null,notes:value.notes||null,status:value.action==="submit"?"PENDING_REVIEW":"DRAFT",
      submittedAt:value.action==="submit"?new Date():null}});
    const event=await tx.supplyReviewEvent.create({data:{supplyId:s.id,actorId:account.id,status:s.status}});
    if(s.status==="PENDING_REVIEW")await notifySupplyStaff(tx,account.id,s.id,event.id);
    await tx.auditEvent.create({data:{actorId:account.id,action:"SUPPLY_CREATED",subjectId:s.id}});
    return s;
  });
  return {id:supply.id,status:supply.status};
}
export async function changeSupply(id:string,input:unknown){
  const {account,db}=await requireActor("FARMER");
  const value=supplyInput.parse(input);
  z.uuid().parse(id);
  return db.$transaction(async tx=>{
  await lockFarmer(tx,account.id);
  await validateSupplyLinks(tx,account.id,value);
  if(value.action==="submit"){
    const v=await tx.farmerVerification.findUnique({where:{farmerId:account.id}});
    if(v?.status!=="VERIFIED")throw new PublicError(409,"Your farmer verification must be approved before submitting supply for review.");
  }
    const existing=await tx.supplyDeclaration.findFirst({where:{id,farmerId:account.id}});
    if(!existing)throw new PublicError(404,"Supply record not found.");
    if(!value.updatedAt||existing.updatedAt.getTime()!==new Date(value.updatedAt).getTime())throw new PublicError(409,"Supply changed. Reload before editing.");
    if(!(["DRAFT","MORE_INFO_REQUIRED","REJECTED"] as string[]).includes(existing.status))throw new PublicError(409,"This record is under review or approved. Contact Operations to change it.");
    const next=value.action==="submit"?"PENDING_REVIEW":"DRAFT";
    const changed=await tx.supplyDeclaration.updateMany({where:{id,farmerId:account.id,status:existing.status,updatedAt:existing.updatedAt},data:{
      farmId:value.farmId,cropId:value.cropId||null,commodityId:value.commodityId,variety:value.variety||null,
      quantity:value.quantity,unit:value.unit,packaging:value.packaging||null,harvestDate:dateOrNull(value.harvestDate),
      reportedCondition:value.reportedCondition,storageNote:value.storageNote||null,notes:value.notes||null,
      status:next,submittedAt:next==="PENDING_REVIEW"?new Date():null,feedback:null,reviewedAt:null,reviewedById:null}});
    if(changed.count!==1)throw new PublicError(409,"Record changed. Refresh before editing.");
    const event=await tx.supplyReviewEvent.create({data:{supplyId:id,actorId:account.id,status:next}});
    if(next==="PENDING_REVIEW"){await tx.operationsReviewAssignment.deleteMany({where:{kind:"SUPPLY_DECLARATION",subjectId:id}});await notifySupplyStaff(tx,account.id,id,event.id);}
    await tx.auditEvent.create({data:{actorId:account.id,action:"SUPPLY_UPDATED",subjectId:id}});
    return {id,status:next};
  });
}
// Withdrawal is permitted only before Operations approves supply or any commercial allocation.
// Approved supply requires a separate Operations-managed reversal policy, not farmer self-service.
export async function withdrawSupply(id:string,input:unknown){
  const {account,db}=await requireActor("FARMER");
  z.string().uuid().parse(id);
  const {reason}=supplyWithdrawalInput.parse(input);
  return db.$transaction(async tx=>{
    await lockFarmer(tx,account.id);
    const current=await tx.supplyDeclaration.findFirst({where:{id,farmerId:account.id}});
    if(!current)throw new PublicError(404,"Supply record not found.");
    if(!(["DRAFT","PENDING_REVIEW"] as string[]).includes(current.status))
      throw new PublicError(409,"Only drafts or pending submissions can be withdrawn. Contact Operations about reviewed supply.");
    const changed=await tx.supplyDeclaration.updateMany({
      where:{id,farmerId:account.id,status:current.status},data:{status:"WITHDRAWN"}
    });
    if(changed.count!==1)throw new PublicError(409,"Supply status changed. Reload before trying again.");
    const event=await tx.supplyReviewEvent.create({data:{supplyId:id,actorId:account.id,status:"WITHDRAWN",note:reason}});
    if(current.status==="PENDING_REVIEW")await notifySupplyStaff(tx,account.id,id,event.id,"withdrawn");
    await tx.auditEvent.create({data:{actorId:account.id,action:"SUPPLY_WITHDRAWN",subjectId:id}});
    return {id,status:"WITHDRAWN"};
  });
}

// All Operations decisions are delegated to the assignment and evidence-gated review service.
// Farmer verification must remain approved before supply approval (enforced in operations/review.ts).
export { reviewFarmer, reviewSupply } from "@/server/operations/review";

export async function createCommodity(input:unknown){
  const {account,db}=await requireActor("OPERATIONS");
  const value=commodityInput.parse(input);
  const existing=await db.commodity.findFirst({where:{name:{equals:value.name,mode:"insensitive"}}});
  if(existing)throw new PublicError(409,"A commodity with this name already exists.");
  const c=await db.commodity.create({data:{name:value.name}});
  await db.auditEvent.create({data:{actorId:account.id,action:"COMMODITY_CREATED",subjectId:c.id}});
  return {id:c.id};
}
