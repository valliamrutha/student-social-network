// TEMPORARY SAMPLE DATA FOR STAGE 1 UI PREVIEW ONLY
// In Stages 4 to 10, this temporary data will be replaced by real MongoDB data.

export const INITIAL_USER = {
  id: "user-1",
  name: "Amrutha Valli",
  email: "amrutha@student.edu",
  major: "B.Tech Computer Science • 3rd Year",
  bio: "Learning full-stack web development with React, Node.js, and MongoDB. Looking to collaborate on student productivity apps!",
  skills: ["HTML", "CSS", "JavaScript", "React", "Git"],
  interests: ["Web Development", "UI Design", "Open Source", "AI Basics"],
  avatarBg: "#2563eb",
};

export const INITIAL_STUDENTS = [
  {
    id: "stu-1",
    name: "Aarav Sharma",
    major: "Computer Science • 2nd Year",
    bio: "Building small JavaScript games and learning backend APIs with Express.",
    skills: ["JavaScript", "Node.js", "CSS"],
    interests: ["Web Development", "Game Dev"],
    avatarBg: "#1d4ed8",
    connected: false,
  },
  {
    id: "stu-2",
    name: "Sneha Reddy",
    major: "AI & Data Science • 3rd Year",
    bio: "Exploring Python, machine learning datasets, and clean data dashboards.",
    skills: ["Python", "SQL", "React"],
    interests: ["AI/ML", "Data Visualization"],
    avatarBg: "#0284c7",
    connected: true,
  },
  {
    id: "stu-3",
    name: "Rohan Verma",
    major: "Information Tech • 4th Year",
    bio: "Passionate about UI/UX design, Figma prototypes, and accessible React apps.",
    skills: ["UI/UX", "React", "CSS"],
    interests: ["UI Design", "Open Source"],
    avatarBg: "#0369a1",
    connected: false,
  },
  {
    id: "stu-4",
    name: "Meera Nair",
    major: "Cybersecurity • 3rd Year",
    bio: "Learning network fundamentals, Linux, and secure web authentication.",
    skills: ["Linux", "Networking", "JavaScript"],
    interests: ["Cybersecurity", "Web Development"],
    avatarBg: "#2563eb",
    connected: false,
  },
];

export const INITIAL_POSTS = [
  {
    id: "post-1",
    authorId: "user-1",
    authorName: "Amrutha Valli",
    authorMajor: "CS • 3rd Year",
    topic: "React",
    title: "Built my first React Sidebar & Card layout!",
    content:
      "Today I learned how React components and useState work together to switch pages cleanly without reloading the browser.",
    timeAgo: "2 hours ago",
    likes: 14,
    liked: false,
  },
  {
    id: "post-2",
    authorId: "stu-2",
    authorName: "Sneha Reddy",
    authorMajor: "AI & DS • 3rd Year",
    topic: "Python",
    title: "Visualizing student study hours with clean charts",
    content:
      "Finished cleaning my first CSV dataset today. Next step: building a simple web dashboard so students can track weekly goals.",
    timeAgo: "5 hours ago",
    likes: 21,
    liked: true,
  },
  {
    id: "post-3",
    authorId: "stu-3",
    authorName: "Rohan Verma",
    authorMajor: "IT • 4th Year",
    topic: "UI/UX",
    title: "Why blue-and-white contrast improves readability",
    content:
      "Keeping generous card padding and clear visual hierarchy makes student dashboards much easier to scan during late-night study sessions.",
    timeAgo: "1 day ago",
    likes: 18,
    liked: false,
  },
];

export const INITIAL_COMMUNITIES = [
  {
    id: "comm-1",
    name: "Full-Stack Beginners",
    category: "Web Development",
    members: 148,
    description: "A friendly space to ask HTML, CSS, React, Node.js, and MongoDB questions.",
    joined: true,
  },
  {
    id: "comm-2",
    name: "AI & ML Study Circle",
    category: "Artificial Intelligence",
    members: 96,
    description: "Weekly paper summaries, beginner Python notebooks, and Kaggle study buddies.",
    joined: false,
  },
  {
    id: "comm-3",
    name: "UI/UX & Frontend Craft",
    category: "Design",
    members: 74,
    description: "Share portfolio reviews, CSS layout tricks, and clean component designs.",
    joined: true,
  },
  {
    id: "comm-4",
    name: "Campus Hackathon Crew",
    category: "Projects",
    members: 112,
    description: "Find teammates for weekend hackathons and practice 3-minute project demos.",
    joined: false,
  },
];

export const INITIAL_PROJECTS = [
  {
    id: "proj-1",
    title: "Campus Study Room Finder",
    author: "Rohan Verma",
    category: "Web App",
    description:
      "Help students check which library rooms are quiet and available in real time.",
    neededSkills: ["React", "Node.js", "CSS"],
    spotsLeft: 2,
    interested: false,
  },
  {
    id: "proj-2",
    title: "Flashcard Quiz Buddy",
    author: "Sneha Reddy",
    category: "EdTech",
    description:
      "A clean spaced-repetition flashcard tool for exam prep with topic decks.",
    neededSkills: ["JavaScript", "MongoDB", "UI/UX"],
    spotsLeft: 3,
    interested: true,
  },
  {
    id: "proj-3",
    title: "Open Source Notes Hub",
    author: "Aarav Sharma",
    category: "Community Tool",
    description:
      "Organize semester-wise lecture notes and solved lab sheets for junior students.",
    neededSkills: ["HTML", "CSS", "Express"],
    spotsLeft: 2,
    interested: false,
  },
];

export const INITIAL_NOTIFICATIONS = [
  { id: "n-1", text: "Sneha Reddy liked your React learning post.", time: "10m ago" },
  { id: "n-2", text: "New project posted: Campus Study Room Finder.", time: "1h ago" },
  { id: "n-3", text: "Welcome to CircleUp! Complete your profile skills.", time: "1d ago" },
];
