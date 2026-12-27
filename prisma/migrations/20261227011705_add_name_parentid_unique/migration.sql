/*
  Warnings:

  - A unique constraint covering the columns `[name,parent_id]` on the table `category` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "category_name_parent_id_key" ON "category"("name", "parent_id");
