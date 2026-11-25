// apps/team3-education/team3-service/scripts/seed-ranks.ts
import 'dotenv/config';
import { getDB } from '../src/db/drizzle';
import { ranks, avatars } from '../src/db';

async function main() {
  const DB = getDB();

  console.log('🌱 Seeding ranks...');

  await DB.insert(ranks).values([
    {
      id: 1,
      name: 'Rookie',
      minXp: 0,
      maxXp: 999,
      avatar: '/avatars/rookie.png',
    },
    {
      id: 2,
      name: 'Warrior',
      minXp: 1000,
      maxXp: 2499,
      avatar: '/avatars/warrior.png',
    },
    {
      id: 3,
      name: 'Expert',
      minXp: 2500,
      maxXp: 4999,
      avatar: '/avatars/expert.png',
    },
    {
      id: 4,
      name: 'Epic',
      minXp: 5000,
      maxXp: 9999,
      avatar: '/avatars/epic.png',
    },
    {
      id: 5,
      name: 'Legend',
      minXp: 10000,
      maxXp: 99999,
      avatar: '/avatars/legend.png',
    },
  ]);

  console.log('Ranks seeded');

  console.log('Seeding avatars...');

  await DB.insert(avatars).values([
    { id: 1, name: 'Rookie Bunny', minXp: 0, rankId: 1, price: 0 },
    { id: 2, name: 'Warrior Bunny', minXp: 1000, rankId: 2, price: 100 },
    { id: 3, name: 'Expert Bunny', minXp: 2500, rankId: 3, price: 250 },
    { id: 4, name: 'Epic Bunny', minXp: 5000, rankId: 4, price: 500 },
    { id: 5, name: 'Legend Bunny', minXp: 10000, rankId: 5, price: 1000 },
  ]);

  console.log(' Avatars seeded');
}

main().catch(console.error);
