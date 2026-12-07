import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(p,"utf8");
test("production fields have migration, schema, validation and form coverage",()=>{
 const schema=read("prisma/schema.prisma"),sql=read("prisma/migrations/20261207000000_farmer_production_details/migration.sql"),v=read("src/server/agriculture/validators.ts"),forms=read("src/features/agriculture/forms.tsx");
 for(const field of ["areaHectares","latitude","longitude","cultivationHectares","plantingSeason","actualHarvestAt","actualHarvestQuantity","actualHarvestUnit"]){
  for(const source of [schema,sql,v,forms])assert.ok(source.includes(field),field);
 }
 assert.match(sql,/farms_coordinates_valid/);assert.match(sql,/crop_actual_harvest_valid/);
});
test("crop production changes retain ownership, atomicity and separation from stock",()=>{
 const actions=read("src/server/agriculture/actions.ts");
 const crop=actions.slice(actions.indexOf("export async function createCrop"),actions.indexOf("async function validateSupplyLinks"));
 assert.match(crop,/lockFarmer/);assert.match(crop,/cultivationHectares/);assert.match(crop,/actualHarvestQuantity/);
 assert.doesNotMatch(crop,/supplyDeclaration\.(create|update|delete)|supplyLot\./);
 const page=read("src/app/farmer/my-supply/[...slug]/page.tsx");
 assert.match(page,/Harvest history/);assert.match(page,/ProductImage/);assert.match(page,/quantity:""/);
});
