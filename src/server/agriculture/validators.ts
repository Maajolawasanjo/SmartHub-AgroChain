import { z } from "zod";
import { NIGERIA_STATES } from "@/features/auth/auth-rules";

const id = z.string().uuid();
const text = (max:number) => z.string().trim().max(max);
const optionalText = (max:number) => text(max).optional().or(z.literal(""));
const date = z.iso.date().optional().or(z.literal(""));
const quantity = z.coerce.number().positive().max(1000000000).refine(v => Math.round(v * 1000) === v * 1000, "At most three decimal places.");
export const units = ["KG", "TONNE", "BAG", "PIECE"] as const;
const optionalDecimal=(min:number,max:number,places:number,positive=false)=>z.union([z.number(),z.string().trim().regex(/^-?\d+(?:\.\d+)?$/).transform(Number)]).pipe(z.number().min(min).max(max).refine(v=>(!positive||v>0)&&Math.abs(v*10**places-Math.round(v*10**places))<0.0001,"Invalid precision or value.")).optional().or(z.literal("")).or(z.null()).transform(v=>v===""||v==null?null:v);
export const farmInput = z.object({
  name: z.string().trim().min(2).max(160),
  state: z.string().refine(v=>NIGERIA_STATES.includes(v as (typeof NIGERIA_STATES)[number]),"Select a valid Nigerian state or FCT."),
  lga: z.string().trim().min(2).max(120),
  community:optionalText(160), locationNote:optionalText(500),
  areaHectares:optionalDecimal(0,999999999,3,true), latitude:optionalDecimal(-90,90,6), longitude:optionalDecimal(-180,180,6),
}).superRefine((v,ctx)=>{if((v.latitude===null)!==(v.longitude===null))ctx.addIssue({code:"custom",path:["latitude"],message:"Provide both latitude and longitude, or neither."});});

const cropDetails = {
  variety:optionalText(120),
  stage:z.enum(["PLANNED","GROWING","HARVESTED","INACTIVE"]).default("GROWING"),
  plantingDate:date, expectedHarvestAt:date,
  estimatedQuantity:z.union([quantity,z.literal(""),z.null()]).optional(),
  estimatedUnit:z.enum(units).optional().or(z.literal("")),
  cultivationHectares:optionalDecimal(0,999999999,3,true), plantingSeason:optionalText(80),
  actualHarvestAt:date, actualHarvestQuantity:optionalDecimal(0,1000000000,3,true), actualHarvestUnit:z.enum(units).optional().or(z.literal("")),
  notes:optionalText(2000),
};
function validateCrop(v:{estimatedQuantity?:number|string|null;estimatedUnit?:string;plantingDate?:string;expectedHarvestAt?:string;stage:string;actualHarvestAt?:string;actualHarvestQuantity?:number|null;actualHarvestUnit?:string},ctx:z.RefinementCtx){
  const actual=Boolean(v.actualHarvestAt||v.actualHarvestQuantity||v.actualHarvestUnit);
  if(actual&&(!v.actualHarvestAt||!v.actualHarvestQuantity||!v.actualHarvestUnit))ctx.addIssue({code:"custom",path:["actualHarvestAt"],message:"Enter actual harvest date, quantity and unit together."});
  if(actual&&!["HARVESTED","INACTIVE"].includes(v.stage))ctx.addIssue({code:"custom",path:["stage"],message:"Actual harvest requires harvested or inactive stage."});
  if(v.actualHarvestAt&&(v.actualHarvestAt>new Date().toISOString().slice(0,10)||(v.plantingDate&&v.actualHarvestAt<v.plantingDate)))ctx.addIssue({code:"custom",path:["actualHarvestAt"],message:"Actual harvest must be between planting and today."});
  if(v.estimatedQuantity && !v.estimatedUnit)ctx.addIssue({code:"custom",path:["estimatedUnit"],message:"Select a unit for the estimated quantity."});
  if(v.plantingDate && v.expectedHarvestAt && v.expectedHarvestAt < v.plantingDate)ctx.addIssue({code:"custom",path:["expectedHarvestAt"],message:"Expected harvest cannot precede planting."});
}
export const cropInput = z.object({farmId:id,commodityId:id,...cropDetails}).superRefine(validateCrop);
// The source farm/commodity cannot be silently changed after creation: physical supply may reference this crop.
// An exact last-seen timestamp prevents overwriting a newer farmer edit from another browser/device.
export const cropUpdateInput = z.object({...cropDetails,updatedAt:z.iso.datetime({offset:true})}).superRefine(validateCrop);

export const supplyInput=z.object({
  farmId:id, cropId:id.optional().or(z.literal("")), commodityId:id,
  variety:optionalText(120), quantity, unit:z.enum(units), packaging:optionalText(160),
  harvestDate:date, reportedCondition:z.string().trim().min(2).max(160),
  storageNote:optionalText(1000), notes:optionalText(2000),
  action:z.enum(["draft","submit"]), updatedAt:z.iso.datetime({offset:true}).optional(),
}).superRefine((v,ctx)=>{
  if(v.harvestDate&&v.harvestDate>new Date().toISOString().slice(0,10))ctx.addIssue({code:"custom",path:["harvestDate"],message:"Harvest date cannot be in the future."});
  if(v.unit==="BAG" && (!v.packaging || v.packaging.trim().length<5))
    ctx.addIssue({code:"custom",path:["packaging"],message:"For bags, describe each package's net weight and units."});
});
export const supplyWithdrawalInput=z.object({reason:z.string().trim().min(5).max(500)});
export const reviewInput=z.object({
  decision:z.enum(["approve","more_info","reject"]), note:optionalText(2000),
}).superRefine((v,ctx)=>{if(!v.note || v.note.trim().length<5)ctx.addIssue({code:"custom",path:["note"],message:"A useful explanation is required."});});
export const commodityInput=z.object({name:z.string().trim().min(2).max(100)});
