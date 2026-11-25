import { getDB } from '@/db/drizzle';
import { ranks as Ranks, avatars as Avatars } from '@/db';
import { eq } from 'drizzle-orm';

export const ranks = async () => {
  const DB = getDB();
  return DB.select().from(Ranks);
};

export const avatars = async () => {
  const DB = getDB();
  return DB.select().from(Avatars);
};
