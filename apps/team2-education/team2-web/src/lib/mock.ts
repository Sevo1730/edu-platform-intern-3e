import { setToken, storeUser } from './auth';

export const MOCK_TEACHERS = [
  {
    id: '1',
    name: 'Dr. Sarah Chen',
    subject: 'Математик',
    bio: 'MIT-ийн Математикийн Ph.D. Диференциал тооцоо, шугаман алгебр, статистикийн 10+ жилийн туршлагатай.',
    color: '#6366F1',
    price: 30000,
    subscriberCount: 1204,
    avgRating: 4.5,
    lessons: [
      { id: 'l1', title: 'Introduction to Calculus',  desc: 'Limits, derivatives, and integrals with intuition.', type: 'video', label: 'Диференциал тооцоо', url: '#' },
      { id: 'l2', title: 'Derivative Rules',           desc: 'Power rule, chain rule, product rule explained.', type: 'pdf',   label: 'Диференциал тооцоо', url: '#' },
      { id: 'l3', title: 'Integration Basics',         desc: 'Substitution and integration by parts.',          type: 'pdf',   label: 'Интеграл',           url: '#' },
      { id: 'l4', title: 'Advanced Integration',       desc: 'Partial fractions and improper integrals.',       type: 'pdf',   label: 'Интеграл',           url: '#' },
      { id: 'l5', title: 'Linear Algebra Intro',       desc: 'Vectors, matrices, and transformations.',         type: 'video', label: 'Шугаман алгебр',     url: '#' },
    ],
  },
  {
    id: '2',
    name: 'Prof. James Wright',
    subject: 'Түүх',
    bio: 'Оксфордын их сургуулийн дундад болон орчин үеийн Европын түүхийн хичээл заадаг.',
    color: '#F59E0B',
    price: 28000,
    subscriberCount: 876,
    avgRating: 5.0,
    lessons: [
      { id: 'l6', title: 'Medieval Europe',  desc: 'Feudalism and the Catholic Church.',       type: 'video', label: 'Дундад зуун', url: '#' },
      { id: 'l7', title: 'The Renaissance',  desc: 'Art, science, and humanism reborn.',       type: 'pdf',   label: 'Дундад зуун', url: '#' },
    ],
  },
  {
    id: '3',
    name: 'Dr. Maya Patel',
    subject: 'Биологи',
    bio: 'Стэнфордын их сургуулийн эрдэм шинжилгээний ажилтан. Молекул биологи, генетик, CRISPR чиглэлээр мэргэшсэн.',
    color: '#10B981',
    price: 32000,
    subscriberCount: 2341,
    avgRating: 5.0,
    lessons: [
      { id: 'l8',  title: 'DNA Structure',    desc: 'Watson-Crick model and base pairing.', type: 'video', label: 'Генетик',    url: '#' },
      { id: 'l9',  title: 'CRISPR Explained', desc: 'Gene editing for beginners.',          type: 'video', label: 'Генетик',    url: '#' },
      { id: 'l10', title: 'Cell Division',    desc: 'Mitosis vs meiosis step by step.',     type: 'pdf',   label: 'Эс судлал', url: '#' },
    ],
  },
  {
    id: '4',
    name: 'Mr. Carlos Rivera',
    subject: 'Испани хэл',
    bio: 'Испани хэлний төрөл ярианы эзэн, грамматик болон яриаг сайжруулахад тусална.',
    color: '#EF4444',
    price: 24000,
    subscriberCount: 534,
    avgRating: 5.0,
    lessons: [
      { id: 'l11', title: 'Spanish A1 Basics', desc: 'Greetings and everyday phrases.', type: 'video', label: 'Анхан шат', url: '#' },
    ],
  },
  {
    id: '5',
    name: 'Ms. Priya Sharma',
    subject: 'Физик',
    bio: 'Квант механик болон термодинамикийн судлаач. IIT Bombay-с докторын зэрэгтэй.',
    color: '#8B5CF6',
    price: 28000,
    subscriberCount: 987,
    avgRating: 4.7,
    lessons: [
      { id: 'l12', title: 'Quantum Basics',      desc: 'Wave-particle duality explained.',    type: 'video', label: 'Квант', url: '#' },
      { id: 'l13', title: 'Thermodynamics 101',  desc: 'Laws of thermodynamics.',             type: 'pdf',   label: 'Термо', url: '#' },
    ],
  },
  {
    id: '6',
    name: 'Mr. Alex Kim',
    subject: 'Програмчлал',
    bio: 'Google-ийн хуучин инженер. Python, алгоритм, machine learning чиглэлээр заадаг.',
    color: '#14B8A6',
    price: 35000,
    subscriberCount: 3102,
    avgRating: 4.9,
    lessons: [
      { id: 'l14', title: 'Python Fundamentals', desc: 'Variables, loops, and functions.',    type: 'video', label: 'Python',     url: '#' },
      { id: 'l15', title: 'Data Structures',     desc: 'Lists, dicts, trees, graphs.',        type: 'video', label: 'Алгоритм',   url: '#' },
      { id: 'l16', title: 'Intro to ML',         desc: 'Supervised vs unsupervised learning.',type: 'pdf',   label: 'ML',         url: '#' },
    ],
  },
  {
    id: '7',
    name: 'Dr. Elena Novak',
    subject: 'Хими',
    bio: 'Органик хими судлаач. MIT постдок хийсэн туршлагатай.',
    color: '#EC4899',
    price: 26000,
    subscriberCount: 621,
    avgRating: 4.6,
    lessons: [
      { id: 'l17', title: 'Organic Chemistry Basics', desc: 'Functional groups and reactions.', type: 'video', label: 'Органик', url: '#' },
      { id: 'l18', title: 'Chemical Bonding',          desc: 'Ionic, covalent, metallic bonds.', type: 'pdf',   label: 'Үндэс',  url: '#' },
    ],
  },
];

export const MOCK_REVIEWS: Record<string, { user: string; rating: number; text: string; date: string }[]> = {
  '1': [
    { user: 'Alex M.',  rating: 5, text: 'Best math teacher I\'ve ever had.', date: '3 days ago' },
    { user: 'Jamie L.', rating: 4, text: 'Really thorough lessons.',          date: '1 week ago'  },
  ],
  '2': [
    { user: 'Б. Нарантуяа', rating: 5, text: 'Маш тод ойлгомжтой тайлбарладаг.', date: '2 days ago' },
  ],
};

export const MOCK_MESSAGES: Record<string, { user: string; text: string; time: string }[]> = {
  '1': [
    { user: 'Alex M.',  text: 'The calculus notes are so helpful!',             time: '2h ago' },
    { user: 'Jamie L.', text: 'Anyone else struggling with integration by parts? 😅', time: '1h ago' },
  ],
  '2': [],
};

export const MOCK_SUBSCRIBERS = [
  { id: 's1', name: 'Б. Болд',     initial: 'Б', color: '#6366F1', progress: 45 },
  { id: 's2', name: 'fsfsf',       initial: 'f', color: '#8B5CF6', progress: 20 },
  { id: 's3', name: 'dsadas',      initial: 'd', color: '#F59E0B', progress: 10 },
];

export const MOCK_USER_STUDENT = {
  id: 'u1',
  name: 'Б. Болд',
  email: 'student@test.mn',
  role: 'student' as const,
};

export const MOCK_USER_TEACHER = {
  id: 'u2',
  name: 'sadadas',
  email: 'teacher@test.mn',
  role: 'teacher' as const,
};

export function mockLogin(role: 'student' | 'teacher' = 'student') {
  const user = role === 'teacher' ? MOCK_USER_TEACHER : MOCK_USER_STUDENT;
  setToken('mock-token-' + role);
  storeUser(user);
  return user;
}

export function getMockTeacher(id: string) {
  return MOCK_TEACHERS.find(t => t.id === id) ?? null;
}

