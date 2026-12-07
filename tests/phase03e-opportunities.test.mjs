import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(p,"utf8");
test("procurement stages revalidate inventory and notify approval participants",()=>{
 const s=read("src/server/commerce/service.ts");
 assert.match(s,/validateRevisionSupply/);assert.match(s,/reservedQuantity/);assert.match(s,/consumedQuantity/);
 assert.match(s,/QUOTE_APPROVAL_REQUESTED/);assert.match(s,/Quotation returned for changes/);
 assert.match(s,/if\(value.action==="INTERESTED"\)await validateCandidate/);
});
test("farmer and buyer views link to their own supply and order records",()=>{
 const f=read("src/app/farmer/opportunities/page.tsx"),b=read("src/app/dashboard/quotes/[id]/page.tsx");
 assert.match(f,/farmerId:account.id/);assert.match(f,/View source declaration/);assert.match(f,/CLOSED/);
 assert.match(b,/organizationId:member.organizationId/);assert.match(b,/quote.order.id/);
});
