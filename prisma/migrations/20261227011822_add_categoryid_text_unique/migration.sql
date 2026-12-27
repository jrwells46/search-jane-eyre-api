/*
  Warnings:

  - A unique constraint covering the columns `[category_id,text]` on the table `term` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "term_category_id_text_key" ON "term"("category_id", "text");
