/**
 * Seed script — populates the remote Cloudflare D1 database with test teachers.
 * Run with: npx tsx seed.ts
 */
import * as dotenv from 'dotenv';
dotenv.config();

const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID!;
const DATABASE_ID = 'bdafa81d-4a48-455d-ae52-e0254e05e8fd';
const TOKEN = process.env.CLOUDFLARE_D1_TOKEN!;
const BASE_URL = `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/d1/database/${DATABASE_ID}/query`;

async function query(sql: string, params: unknown[] = []) {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ sql, params }),
  });
  const data = await res.json() as any;
  if (!data.success) throw new Error(JSON.stringify(data.errors));
  return data.result[0]?.results ?? [];
}

const TEACHERS = [
  {
    id: 'seed-teacher-1',
    name: 'Dr. Sarah Chen',
    email: 'sarah@test.mn',
    subject: 'Математик',
    bio: 'MIT-ийн Математикийн Ph.D. Диференциал тооцоо, шугаман алгебр, статистикийн 10+ жилийн туршлагатай.',
    color: '#6366F1',
    lessons: [
      { id: 'seed-l1', title: 'Introduction to Calculus', description: 'Limits, derivatives, and integrals with intuition.', type: 'video', label: 'Диференциал тооцоо', url: 'https://example.com/l1' },
      { id: 'seed-l2', title: 'Derivative Rules', description: 'Power rule, chain rule, product rule explained.', type: 'pdf', label: 'Диференциал тооцоо', url: 'https://example.com/l2' },
    ],
  },
  {
    id: 'seed-teacher-2',
    name: 'Prof. James Wright',
    email: 'james@test.mn',
    subject: 'Түүх',
    bio: 'Оксфордын их сургуулийн дундад болон орчин үеийн Европын түүхийн хичээл заадаг.',
    color: '#F59E0B',
    lessons: [
      { id: 'seed-l3', title: 'Medieval Europe', description: 'Feudalism and the Catholic Church.', type: 'video', label: 'Дундад зуун', url: 'https://example.com/l3' },
    ],
  },
  {
    id: 'seed-teacher-3',
    name: 'Dr. Maya Patel',
    email: 'maya@test.mn',
    subject: 'Биологи',
    bio: 'Стэнфордын их сургуулийн эрдэм шинжилгээний ажилтан. Молекул биологи, генетик, CRISPR чиглэлээр мэргэшсэн.',
    color: '#10B981',
    lessons: [
      { id: 'seed-l4', title: 'DNA Structure', description: 'Watson-Crick model and base pairing.', type: 'video', label: 'Генетик', url: 'https://example.com/l4' },
      { id: 'seed-l5', title: 'CRISPR Explained', description: 'Gene editing for beginners.', type: 'video', label: 'Генетик', url: 'https://example.com/l5' },
    ],
  },
  {
    id: 'seed-teacher-4',
    name: 'Mr. Alex Kim',
    email: 'alex@test.mn',
    subject: 'Програмчлал',
    bio: 'Google-ийн хуучин инженер. Python, алгоритм, machine learning чиглэлээр заадаг.',
    color: '#14B8A6',
    lessons: [
      { id: 'seed-l6', title: 'Python Fundamentals', description: 'Variables, loops, and functions.', type: 'video', label: 'Python', url: 'https://example.com/l6' },
      { id: 'seed-l7', title: 'Data Structures', description: 'Lists, dicts, trees, graphs.', type: 'video', label: 'Алгоритм', url: 'https://example.com/l7' },
    ],
  },
  {
    id: 'seed-teacher-5',
    name: 'Ms. Priya Sharma',
    email: 'priya@test.mn',
    subject: 'Физик',
    bio: 'Квант механик болон термодинамикийн судлаач. IIT Bombay-с докторын зэрэгтэй.',
    color: '#8B5CF6',
    lessons: [
      { id: 'seed-l8', title: 'Quantum Basics', description: 'Wave-particle duality explained.', type: 'video', label: 'Квант', url: 'https://example.com/l8' },
    ],
  },
];

async function seed() {
  console.log('Seeding database...\n');

  for (const t of TEACHERS) {
    // Insert user
    await query(
      `INSERT OR IGNORE INTO users (id, name, email, password, role) VALUES (?, ?, ?, '', 'teacher')`,
      [t.id, t.name, t.email]
    );
    console.log(`✓ User: ${t.name}`);

    // Insert teacher profile
    await query(
      `INSERT OR IGNORE INTO teachers (id, subject, bio, color) VALUES (?, ?, ?, ?)`,
      [t.id, t.subject, t.bio, t.color]
    );
    console.log(`  └ Teacher profile: ${t.subject}`);

    // Insert lessons
    for (const l of t.lessons) {
      await query(
        `INSERT OR IGNORE INTO lessons (id, teacher_id, title, description, type, label, url) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [l.id, t.id, l.title, l.description, l.type, l.label, l.url]
      );
      console.log(`    └ Lesson: ${l.title}`);
    }
  }

  console.log('\nDone! Teachers seeded successfully.');
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
