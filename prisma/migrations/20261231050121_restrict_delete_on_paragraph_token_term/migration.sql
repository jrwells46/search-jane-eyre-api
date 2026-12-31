-- DropForeignKey
ALTER TABLE "paragraph_token" DROP CONSTRAINT "paragraph_token_term_id_fkey";

-- AddForeignKey
ALTER TABLE "paragraph_token" ADD CONSTRAINT "paragraph_token_term_id_fkey" FOREIGN KEY ("term_id") REFERENCES "term"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
