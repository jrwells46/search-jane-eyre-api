import type { RequestHandler } from 'express';
import { categoryService } from '../services/category.service';

export const createCategory: RequestHandler = async (req, res) => {
  const { name, parentId } = req.body;
  const category = await categoryService.createCategory(
    name as string,
    parentId as string,
  );
  res.status(201).json(category);
};
