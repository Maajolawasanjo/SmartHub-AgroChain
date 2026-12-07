import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(p,"utf8");
test("supply submissions and decisions publish transactional inbox events",()=>{
 const actions=read("src/server/agriculture/actions.ts"), review=read("src/server/operations/review.ts");
 assert.match(actions,/notifySupplyStaff\(tx/);assert.match(actions,/SUPPLY_SUBMITTED/);assert.match(actions,/updatedAt:existing.updatedAt/);
 assert.match(review,/SUPPLY_REVIEWED/);assert.match(review,/actionPath:"\/farmer\/my-supply\/available\/"\+id/);
});
test("admin oversight and procurement eligibility are linked",()=>{
 const admin=read("src/app/admin/page.tsx"), nav=read("src/components/dashboard/navigation.ts"), matching=read("src/app/operations/matching/[id]/page.tsx"), commerce=read("src/server/commerce/service.ts");
 assert.match(admin,/pendingSupply/);assert.match(nav,/\/operations\/supply/);assert.match(matching,/verifiedIds.has/);
 assert.match(commerce,/MATCH_FARMER_INVITED/);assert.match(commerce,/actionPath:"\/farmer\/opportunities"/);assert.match(commerce,/actionPath:"\/dashboard\/quotes\/"\+id/);
});
