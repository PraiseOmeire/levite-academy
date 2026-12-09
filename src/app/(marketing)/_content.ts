/**
 * Homepage copy and images. EVERYTHING HERE IS PLACEHOLDER: replace the text with the
 * academy's real copy and the photos with its own (currently free Unsplash photos).
 */

/** Asks Unsplash for a pre-sized copy, so Next's optimiser never downloads multi-MB originals. */
const unsplash = (id: string, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&q=75&w=${width}`;

export const HERO = {
  eyebrow: "Online music school for every age",
  title: "Learn to play music, one lesson at a time.",
  body: "Step-by-step video lessons in piano, guitar, saxophone, trumpet and violin, with a real instructor reviewing every assignment you record. Learn from home, at a pace that leaves room to practise.",
  image: {
    src: unsplash("photo-1621570169694-4867389dcc66", 1400),
    alt: "A young woman practising guitar at home with a laptop open beside her",
  },
};

export const WELCOME = {
  title: "Welcome to City Levite Music Academy",
  body: [
    "We believe anyone can learn to make music, whether you're seven or seventy, picking up an instrument for the first time or returning to one you love.",
    "Our lessons are short, focused and built in order, so each one prepares you for the next. You practise what you've learned, record yourself playing, and an instructor gives you personal feedback before you move on.",
  ],
  images: [
    { src: unsplash("photo-1733849274750-e25feaac8698", 900), alt: "Hands playing a vintage piano" },
    { src: unsplash("photo-1544986290-c9b4969acabc", 700), alt: "A violinist with locs playing among trees" },
  ],
  pillars: [
    { title: "Structured", text: "A clear path from your first note to confident playing." },
    { title: "Personal", text: "Every assignment is reviewed by an instructor, not a robot." },
    { title: "Flexible", text: "Watch on your phone or laptop, whenever suits you." },
  ],
};

export const INSTRUMENTS = [
  {
    slug: "piano",
    name: "Piano",
    blurb: "Build a strong foundation in melody, harmony and reading music.",
    image: { src: unsplash("photo-1742134517749-5f8f074b52d5"), alt: "A pianist in a yellow jacket playing a grand piano" },
  },
  {
    slug: "guitar",
    name: "Guitar",
    blurb: "From your first chords to strumming patterns and solos.",
    image: { src: unsplash("photo-1588374481268-6cf95436cde2"), alt: "A woman playing an acoustic guitar" },
  },
  {
    slug: "saxophone",
    name: "Saxophone",
    blurb: "Breath control, tone and the soulful sound of the sax.",
    image: { src: unsplash("photo-1575425050048-cc8fa7c193b2"), alt: "A saxophonist in a white shirt and braces playing outdoors" },
  },
  {
    slug: "trumpet",
    name: "Trumpet",
    blurb: "Develop your embouchure, range and bright, confident tone.",
    image: { src: unsplash("photo-1521073693667-45e659e3ad27"), alt: "A trumpet player in a brown hat" },
  },
  {
    slug: "violin",
    name: "Violin",
    blurb: "Posture, bowing and intonation, taught step by step.",
    image: { src: unsplash("photo-1553892513-53c40bbcba93"), alt: "A young woman playing the violin outdoors" },
  },
] as const;

export const STEPS = [
  { title: "Choose your instrument", text: "Pick an instrument and the level that matches where you are today." },
  { title: "Watch the lesson", text: "Short video lessons, around 12 minutes each, that you can rewatch anytime." },
  { title: "Record your assignment", text: "Practise what you learned, then record yourself and submit it." },
  { title: "Get feedback, move on", text: "An instructor reviews it within 48 hours. Once approved, the next lesson unlocks." },
];

export const FEATURES = [
  { title: "Real instructor feedback", text: "Personal comments on every recording, so you know exactly what to work on." },
  { title: "Room to practise", text: "Three new lessons a week: enough to progress, with time to master each one." },
  { title: "See your progress", text: "Always know where you are, from Lesson 1 to the end of your level." },
  { title: "For every age", text: "Lessons designed for children, teens and adults alike, with parental consent for under-18s." },
  { title: "Any device", text: "Learn on your phone, tablet or laptop, wherever you are." },
  { title: "Your lessons, protected", text: "Private video lessons for enrolled students only." },
];

/** Sample testimonials: replace with real quotes (with the person's permission) before launch. */
export const TESTIMONIALS = [
  {
    quote: "I took this course and the teachings were very easy to follow through. Every lesson builds on the last, so I always knew what to practise next.",
    name: "Adebayo Emmanuel",
    detail: "Guitar student",
  },
  {
    quote: "My child took this course and found it so much easier to learn the things they had been struggling with. The feedback after every assignment made all the difference.",
    name: "Mr. Olakunle",
    detail: "Parent",
  },
  {
    quote: "Recording my assignments every week kept me practising, and my tutor's comments were always clear and encouraging. I'm now playing songs I never thought I could.",
    name: "Chidima Okoye",
    detail: "Violin student",
  },
];

export const FAQS = [
  {
    q: "Do I need any experience?",
    a: "No. Beginners start from the very first note. If you already play, choose intermediate or expert, and you can switch level for free in your first week.",
  },
  {
    q: "How do assignments work?",
    a: "After watching more than half of a lesson, you'll see its assignment, usually a short recording of you playing. An instructor reviews it within 48 hours and gives you feedback.",
  },
  {
    q: "Can children join?",
    a: "Yes, students of all ages are welcome. For under-18s we ask for a parent or guardian's email and consent during sign-up.",
  },
  {
    q: "What happens if I stop my subscription?",
    a: "Your lessons lock, but your progress is saved. Renew anytime and you'll continue exactly where you left off.",
  },
];

export const CTA_IMAGE = {
  src: unsplash("photo-1707944494732-e706d511456d", 1800), // saxophonist on stage
  alt: "",
};

export const CONTACT = {
  email: "youngmee@gmail.com",
  whatsapp: "+234 708 212 9505",
};
