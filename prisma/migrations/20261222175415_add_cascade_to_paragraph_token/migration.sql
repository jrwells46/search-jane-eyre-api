-- DropForeignKey
ALTER TABLE "paragraph_token" DROP CONSTRAINT "paragraph_token_paragraph_id_fkey";

-- AddForeignKey
ALTER TABLE "paragraph_token" ADD CONSTRAINT "paragraph_token_paragraph_id_fkey" FOREIGN KEY ("paragraph_id") REFERENCES "paragraph"("id") ON DELETE CASCADE ON UPDATE CASCADE;
