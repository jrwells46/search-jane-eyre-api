/*
  Warnings:

  - A unique constraint covering the columns `[text]` on the table `word` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "word_text_key" ON "word"("text");
