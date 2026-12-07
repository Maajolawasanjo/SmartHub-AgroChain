BEGIN;
ALTER TABLE "match_proposals" ADD COLUMN "responseDueAt" TIMESTAMP(3), ADD COLUMN "closedAt" TIMESTAMP(3), ADD COLUMN "closureReason" VARCHAR(1000), ADD COLUMN "originalQuantity" DECIMAL(18,3);
ALTER TABLE "match_proposals" ADD CONSTRAINT "match_original_quantity_valid" CHECK ("originalQuantity" IS NULL OR ("originalQuantity" > 0 AND "originalQuantity" >= "quantity"));
CREATE UNIQUE INDEX "quote_lines_revisionId_matchId_key" ON "quote_lines"("revisionId","matchId");
DROP INDEX "quote_lines_revisionId_requestLineId_key";
CREATE INDEX "quote_lines_revisionId_requestLineId_idx" ON "quote_lines"("revisionId","requestLineId");
COMMIT;
