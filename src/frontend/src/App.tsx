import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Toaster } from "@/components/ui/sonner";
import { Textarea } from "@/components/ui/textarea";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  BookOpen,
  Brain,
  ChevronRight,
  Cloud,
  Code2,
  Cpu,
  Github,
  Globe,
  Home,
  Info,
  Layers,
  Loader2,
  MessageSquare,
  Play,
  Plus,
  Rocket,
  Save,
  Search,
  Send,
  Sparkles,
  Star,
  Terminal,
  Trash2,
  User,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { Project } from "./backend.d";
import {
  useAddMessage,
  useCreateProject,
  useDeleteProject,
  useGetAllProjects,
  useGetChatHistory,
  useGetUserProfile,
  useUpdateProject,
  useUpdateUserProfile,
} from "./hooks/useQueries";

const queryClient = new QueryClient();

type Tab = "home" | "ide" | "docs" | "chat" | "profile" | "about";

const AI_RESPONSES: Record<string, string> = {
  javascript:
    "JavaScript is the language of the web! It runs in browsers and Node.js. Key concepts: variables (let/const), functions, arrays, objects, promises, and async/await. Want me to show you a quick example?",
  python:
    "Python is perfect for beginners! Its clean syntax reads like English. Great for data science, automation, and web backends with Django or FastAPI. The indentation IS the syntax — no curly braces needed!",
  react:
    "React is a JavaScript library for building UIs with reusable components. Think of components like LEGO bricks — you build big things from small pieces. useState and useEffect are the most essential hooks to learn.",
  html: "HTML is the skeleton of every web page! It uses tags like <h1>, <p>, <div>, and <img> to structure content. Pair it with CSS for styling and JavaScript for interactivity.",
  css: "CSS makes websites beautiful! Flexbox and Grid are must-knows for layouts. CSS variables (custom properties) help maintain consistent design systems. Tailwind CSS is a popular utility-first framework.",
  debug:
    "Debugging tips: 1) Use console.log() to trace values, 2) Check browser DevTools (F12), 3) Read error messages carefully — they tell you the line number, 4) Break complex problems into smaller pieces.",
  git: "Git tracks your code history! Key commands: `git init`, `git add .`, `git commit -m 'message'`, `git push`. Always commit working code with descriptive messages. Branches let you experiment safely.",
  default:
    "Great question! As your AI coding assistant, I'm here to help you learn and build. Try asking me about JavaScript, Python, React, HTML/CSS, debugging tips, or Git. What are you working on? 🚀",
};

function getAIResponse(message: string): string {
  const lower = message.toLowerCase();
  for (const [key, response] of Object.entries(AI_RESPONSES)) {
    if (lower.includes(key)) return response;
  }
  return AI_RESPONSES.default;
}

const DOC_TOPICS = [
  {
    id: 1,
    lang: "JavaScript",
    icon: "⚡",
    color: "text-yellow-400",
    title: "JavaScript Fundamentals",
    desc: "Variables, functions, closures, promises, and ES6+ features.",
    snippet: `const greet = (name) => {
  return \`Hello, \${name}!\`;
};
console.log(greet('World'));`,
    tags: ["ES6", "Functions", "Async"],
  },
  {
    id: 2,
    lang: "Python",
    icon: "🐍",
    color: "text-green-400",
    title: "Python Basics",
    desc: "Syntax, data types, list comprehensions, and OOP concepts.",
    snippet: `def fibonacci(n):
    if n <= 1: return n
    return fibonacci(n-1) + fibonacci(n-2)

print(fibonacci(10))`,
    tags: ["Syntax", "OOP", "Functions"],
  },
  {
    id: 3,
    lang: "React",
    icon: "⚛️",
    color: "text-cyan-400",
    title: "React Hooks",
    desc: "useState, useEffect, useContext, and custom hooks patterns.",
    snippet: `function Counter() {
  const [count, setCount] = useState(0);
  return (
    <button onClick={() => setCount(c => c+1)}>
      Count: {count}
    </button>
  );
}`,
    tags: ["Hooks", "State", "Components"],
  },
  {
    id: 4,
    lang: "HTML/CSS",
    icon: "🎨",
    color: "text-orange-400",
    title: "CSS Flexbox & Grid",
    desc: "Modern layout techniques for responsive web design.",
    snippet: `.container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  place-items: center;
}`,
    tags: ["Layout", "Responsive", "Grid"],
  },
  {
    id: 5,
    lang: "TypeScript",
    icon: "🔷",
    color: "text-blue-400",
    title: "TypeScript Types",
    desc: "Interfaces, generics, type guards, and utility types.",
    snippet: `interface User {
  id: number;
  name: string;
  role: 'admin' | 'user';
}

const getUser = (id: number): User => {
  return { id, name: 'Dev', role: 'user' };
};`,
    tags: ["Types", "Interfaces", "Generics"],
  },
  {
    id: 6,
    lang: "Git",
    icon: "🔀",
    color: "text-purple-400",
    title: "Git Version Control",
    desc: "Branching strategies, commits, merging, and collaboration workflows.",
    snippet: `# Create and switch to new branch
git checkout -b feature/my-feature

# Stage and commit changes
git add .
git commit -m "feat: add amazing feature"

git push origin feature/my-feature`,
    tags: ["Branching", "Commits", "Workflow"],
  },
];

const DEFAULT_CODE: Record<string, string> = {
  javascript: `// Welcome to Nexus Studio IDE! ⚡
function greetDeveloper(name) {
  const message = \`Hello, \${name}! Ready to code the future? 🚀\`;
  return message;
}

const devName = "Young Coder";
console.log(greetDeveloper(devName));

// Try editing this code and click Run!
const numbers = [1, 2, 3, 4, 5];
const doubled = numbers.map(n => n * 2);
console.log("Doubled:", doubled);`,
  python: `# Welcome to Nexus Studio IDE! 🐍
def greet_developer(name):
    message = f"Hello, {name}! Ready to code the future? 🚀"
    return message

dev_name = "Young Coder"
print(greet_developer(dev_name))

# List comprehension example
numbers = [1, 2, 3, 4, 5]
doubled = [n * 2 for n in numbers]
print(f"Doubled: {doubled}")`,
  html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>My Nexus App</title>
  <style>
    body {
      background: #0a0a1a;
      color: #e0e0ff;
      font-family: 'Segoe UI', sans-serif;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      margin: 0;
    }
    h1 { color: #00d4ff; text-shadow: 0 0 20px #00d4ff44; }
    button {
      background: linear-gradient(135deg, #00d4ff, #8b5cf6);
      border: none; color: white; padding: 10px 24px;
      border-radius: 8px; cursor: pointer; font-size: 16px;
    }
  </style>
</head>
<body>
  <div style="text-align:center">
    <h1>🚀 Hello, Future!</h1>
    <p>Built with Nexus Studio IDE</p>
    <button onclick="alert('You clicked it!')">Click Me!</button>
  </div>
</body>
</html>`,
  typescript: `// TypeScript in Nexus Studio IDE 🔷
interface Developer {
  name: string;
  level: 'beginner' | 'intermediate' | 'expert';
  skills: string[];
}

const createDev = (name: string): Developer => ({
  name,
  level: 'beginner',
  skills: ['HTML', 'CSS', 'JavaScript'],
});

const me = createDev('Young Coder');
console.log(\`Hi, I'm \${me.name}!\`);
console.log(\`Skills: \${me.skills.join(', ')}\`);`,
  css: `/* Nexus Studio - CSS Demo 🎨 */
:root {
  --neon-cyan: #00d4ff;
  --neon-purple: #8b5cf6;
  --dark-bg: #0a0a1a;
}

.card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 0 30px rgba(0, 212, 255, 0.1);
  transition: transform 0.3s ease;
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 0 40px rgba(0, 212, 255, 0.2);
}`,
};

function NexusApp() {
  const [activeTab, setActiveTab] = useState<Tab>("home");

  // IDE state
  const [editorCode, setEditorCode] = useState(DEFAULT_CODE.javascript);
  const [language, setLanguage] = useState("javascript");
  const [projectName, setProjectName] = useState("My First Project");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [previewOutput, setPreviewOutput] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Chat state
  const [chatInput, setChatInput] = useState("");
  const [localMessages, setLocalMessages] = useState<
    Array<{ sender: string; content: string; id: number }>
  >([
    {
      sender: "ai",
      content:
        "Hey there, future developer! 👋 I'm your Nexus AI assistant. Ask me anything about coding — JavaScript, Python, React, HTML/CSS, debugging, or Git. Let's build something amazing! 🚀",
      id: 0,
    },
  ]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Profile state
  const [profileName, setProfileName] = useState("");
  const [profileBio, setProfileBio] = useState("");

  // Docs state
  const [docSearch, setDocSearch] = useState("");
  const [expandedDoc, setExpandedDoc] = useState<number | null>(null);

  // Backend queries
  const { data: projects = [] } = useGetAllProjects();
  const { data: userProfile } = useGetUserProfile();
  const { data: chatHistory = [] } = useGetChatHistory();
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const deleteProject = useDeleteProject();
  const updateProfile = useUpdateUserProfile();
  const addMessage = useAddMessage();

  useEffect(() => {
    if (userProfile) {
      setProfileName(userProfile.name || "");
      setProfileBio(userProfile.bio || "");
    }
  }, [userProfile]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: chatEndRef.current is stable
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [localMessages]);

  useEffect(() => {
    if (chatHistory.length > 0) {
      const mapped = chatHistory.map((m, i) => ({
        sender: m.sender,
        content: m.content,
        id: i + 100,
      }));
      setLocalMessages((prev) => {
        if (prev.length === 1 && prev[0].id === 0) {
          return [prev[0], ...mapped];
        }
        return prev;
      });
    }
  }, [chatHistory]);

  const handleRun = () => {
    if (language === "html") {
      setShowPreview(true);
      setPreviewOutput(editorCode);
      setTimeout(() => {
        if (iframeRef.current) {
          const doc = iframeRef.current.contentDocument;
          if (doc) {
            doc.open();
            doc.write(editorCode);
            doc.close();
          }
        }
      }, 100);
    } else {
      setShowPreview(false);
      const lines = editorCode
        .split("\n")
        .filter((l) => l.includes("console.log") || l.includes("print("));
      const output =
        lines.length > 0
          ? `> Running ${language}...\n${lines.map((l) => `> ${l.trim()}`).join("\n")}\n\n✓ Executed successfully!`
          : `> Running ${language}...\n\n✓ Code executed! (No console output)`;
      setPreviewOutput(output);
    }
    toast.success("Code executed!");
  };

  const handleSave = async () => {
    if (selectedProject) {
      await updateProject.mutateAsync({
        id: selectedProject.id,
        name: projectName,
        language,
        code: editorCode,
      });
      toast.success("Project saved!");
    } else {
      await createProject.mutateAsync({
        name: projectName,
        language,
        code: editorCode,
      });
      toast.success(`Project "${projectName}" created!`);
    }
  };

  const handleNewProject = () => {
    setSelectedProject(null);
    setProjectName("New Project");
    setEditorCode(DEFAULT_CODE[language] || DEFAULT_CODE.javascript);
    setPreviewOutput("");
    setShowPreview(false);
    toast.success("New project started!");
  };

  const handleLoadProject = (project: Project) => {
    setSelectedProject(project);
    setProjectName(project.name);
    setLanguage(project.language);
    setEditorCode(project.code);
    setPreviewOutput("");
    setShowPreview(false);
    toast.success(`Loaded "${project.name}"`);
  };

  const handleDeleteProject = async (id: bigint, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteProject.mutateAsync(id);
    if (selectedProject?.id === id) {
      setSelectedProject(null);
      setProjectName("New Project");
      setEditorCode(DEFAULT_CODE.javascript);
    }
    toast.success("Project deleted");
  };

  const handleLanguageChange = (lang: string) => {
    setLanguage(lang);
    if (!selectedProject) {
      setEditorCode(DEFAULT_CODE[lang] || DEFAULT_CODE.javascript);
    }
  };

  const handleSendChat = async () => {
    if (!chatInput.trim()) return;
    const userMsg = { sender: "user", content: chatInput, id: Date.now() };
    setLocalMessages((prev) => [...prev, userMsg]);
    const userText = chatInput;
    setChatInput("");
    addMessage.mutate({ sender: "user", content: userText });
    setTimeout(() => {
      const aiResponse = getAIResponse(userText);
      const aiMsg = { sender: "ai", content: aiResponse, id: Date.now() + 1 };
      setLocalMessages((prev) => [...prev, aiMsg]);
      addMessage.mutate({ sender: "ai", content: aiResponse });
    }, 800);
  };

  const handleSaveProfile = async () => {
    await updateProfile.mutateAsync({ name: profileName, bio: profileBio });
    toast.success("Profile saved!");
  };

  const filteredDocs = DOC_TOPICS.filter(
    (d) =>
      d.title.toLowerCase().includes(docSearch.toLowerCase()) ||
      d.lang.toLowerCase().includes(docSearch.toLowerCase()) ||
      d.tags.some((t) => t.toLowerCase().includes(docSearch.toLowerCase())),
  );

  const navItems: Array<{
    id: Tab;
    icon: React.ReactNode;
    label: string;
    ocid: string;
  }> = [
    {
      id: "home",
      icon: <Home size={18} />,
      label: "Home",
      ocid: "nav.home_link",
    },
    {
      id: "ide",
      icon: <Code2 size={18} />,
      label: "IDE",
      ocid: "nav.ide_link",
    },
    {
      id: "docs",
      icon: <BookOpen size={18} />,
      label: "Docs",
      ocid: "nav.docs_link",
    },
    {
      id: "chat",
      icon: <MessageSquare size={18} />,
      label: "AI Chat",
      ocid: "nav.chat_link",
    },
    {
      id: "profile",
      icon: <User size={18} />,
      label: "Profile",
      ocid: "nav.profile_link",
    },
    {
      id: "about",
      icon: <Info size={18} />,
      label: "About",
      ocid: "nav.about_link",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col font-body">
      {/* Navigation */}
      <header className="sticky top-0 z-50 glass border-b border-border/50">
        <div className="max-w-screen-2xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/80 to-secondary/80 flex items-center justify-center neon-cyan">
              <Cpu size={16} className="text-white" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight">
              <span className="text-primary text-glow-cyan">Nexus</span>
              <span className="text-foreground"> Studio</span>
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                data-ocid={item.ocid}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === item.id
                    ? "bg-primary/20 text-primary border border-primary/30"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
          <div className="flex md:hidden items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                data-ocid={item.ocid}
                onClick={() => setActiveTab(item.id)}
                className={`p-2 rounded-lg transition-all ${
                  activeTab === item.id
                    ? "text-primary bg-primary/20"
                    : "text-muted-foreground"
                }`}
                title={item.label}
              >
                {item.icon}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          {activeTab === "home" && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.25 }}
            >
              <HomePage onNavigate={setActiveTab} />
            </motion.div>
          )}
          {activeTab === "ide" && (
            <motion.div
              key="ide"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.25 }}
              className="h-[calc(100vh-4rem)]"
            >
              <IDEPage
                projects={projects}
                editorCode={editorCode}
                setEditorCode={setEditorCode}
                language={language}
                onLanguageChange={handleLanguageChange}
                projectName={projectName}
                setProjectName={setProjectName}
                selectedProject={selectedProject}
                onRun={handleRun}
                onSave={handleSave}
                onNewProject={handleNewProject}
                onLoadProject={handleLoadProject}
                onDeleteProject={handleDeleteProject}
                previewOutput={previewOutput}
                showPreview={showPreview}
                iframeRef={iframeRef}
                isSaving={updateProject.isPending || createProject.isPending}
              />
            </motion.div>
          )}
          {activeTab === "docs" && (
            <motion.div
              key="docs"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.25 }}
            >
              <DocsPage
                docSearch={docSearch}
                setDocSearch={setDocSearch}
                filteredDocs={filteredDocs}
                expandedDoc={expandedDoc}
                setExpandedDoc={setExpandedDoc}
              />
            </motion.div>
          )}
          {activeTab === "chat" && (
            <motion.div
              key="chat"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.25 }}
              className="h-[calc(100vh-4rem)]"
            >
              <ChatPage
                messages={localMessages}
                chatInput={chatInput}
                setChatInput={setChatInput}
                onSend={handleSendChat}
                chatEndRef={chatEndRef}
                isLoading={addMessage.isPending}
              />
            </motion.div>
          )}
          {activeTab === "profile" && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.25 }}
            >
              <ProfilePage
                profileName={profileName}
                setProfileName={setProfileName}
                profileBio={profileBio}
                setProfileBio={setProfileBio}
                onSave={handleSaveProfile}
                isSaving={updateProfile.isPending}
                projectCount={projects.length}
              />
            </motion.div>
          )}
          {activeTab === "about" && (
            <motion.div
              key="about"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.25 }}
            >
              <AboutPage />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="border-t border-border/40 py-6 px-4 text-center text-sm text-muted-foreground">
        <p>
          &copy; {new Date().getFullYear()} Nexus Studio. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
      <Toaster />
    </div>
  );
}

// ===================== HOME PAGE =====================
function HomePage({ onNavigate }: { onNavigate: (tab: Tab) => void }) {
  const features = [
    {
      icon: <Zap size={24} className="text-yellow-400" />,
      title: "Lightning Fast",
      desc: "Instant execution with real-time preview. Your code runs in milliseconds.",
    },
    {
      icon: <Brain size={24} className="text-purple-400" />,
      title: "AI-Powered",
      desc: "Built-in AI assistant teaches you concepts, fixes bugs, and suggests improvements.",
    },
    {
      icon: <Cloud size={24} className="text-cyan-400" />,
      title: "Cloud Projects",
      desc: "Save and access your projects from anywhere. Never lose your code.",
    },
    {
      icon: <BookOpen size={24} className="text-green-400" />,
      title: "Rich Docs",
      desc: "Interactive documentation with live examples for every major technology.",
    },
    {
      icon: <Layers size={24} className="text-orange-400" />,
      title: "Multi-Language",
      desc: "JavaScript, Python, TypeScript, HTML/CSS — code in your favorite language.",
    },
    {
      icon: <Rocket size={24} className="text-pink-400" />,
      title: "Built for Learners",
      desc: "Designed specifically for young developers learning to build the future.",
    },
  ];

  return (
    <div className="relative overflow-hidden">
      {/* Hero */}
      <section
        className="relative min-h-[90vh] flex items-center justify-center text-center px-4 grid-bg"
        style={{
          backgroundImage: `radial-gradient(ellipse 100% 70% at 50% 0%, oklch(0.18 0.06 255 / 0.5) 0%, transparent 60%), url('/assets/generated/nexus-hero-bg.dim_1920x1080.jpg')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-background/60" />
        <div className="relative z-10 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Badge className="mb-6 bg-primary/20 text-primary border-primary/30 px-4 py-1 text-sm font-medium">
              <Sparkles size={12} className="mr-1" /> The Future of Coding
              Education
            </Badge>
            <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-bold mb-6 leading-none tracking-tight">
              <span className="block text-foreground">Code the</span>
              <span
                className="block animate-gradient"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.72 0.18 200), oklch(0.58 0.2 290), oklch(0.72 0.18 200))",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                Future
              </span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              Nexus Studio is the ultimate coding environment for young
              developers. Write, run, and share code with an AI assistant by
              your side.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                onClick={() => onNavigate("ide")}
                className="bg-primary text-primary-foreground hover:bg-primary/90 neon-cyan font-semibold px-8 text-base"
              >
                <Code2 size={18} className="mr-2" /> Start Coding
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => onNavigate("about")}
                className="border-border/60 hover:bg-muted/50 font-semibold px-8 text-base"
              >
                Learn More <ChevronRight size={18} className="ml-2" />
              </Button>
            </div>
          </motion.div>
        </div>

        <div className="absolute top-20 left-8 hidden xl:block">
          <motion.div
            className="glass rounded-lg p-3 font-mono text-xs text-muted-foreground"
            animate={{ y: [0, -8, 0] }}
            transition={{
              duration: 4,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
          >
            <span className="text-primary">const</span> future ={" "}
            <span className="text-yellow-400">&apos;now&apos;</span>
          </motion.div>
        </div>
        <div className="absolute bottom-32 right-8 hidden xl:block">
          <motion.div
            className="glass rounded-lg p-3 font-mono text-xs text-muted-foreground"
            animate={{ y: [0, 8, 0] }}
            transition={{
              duration: 5,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
              delay: 1,
            }}
          >
            <span className="text-green-400">def</span>{" "}
            <span className="text-cyan-400">build_dreams</span>(): 🚀
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-4 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="font-display text-4xl font-bold mb-4">
            Everything you need to{" "}
            <span className="text-primary text-glow-cyan">level up</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Built for the next generation of developers. Powerful tools, simple
            interface.
          </p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feat, i) => (
            <motion.div
              key={feat.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-xl p-6 hover:border-primary/40 transition-all duration-300 group"
            >
              <div className="w-12 h-12 rounded-lg bg-muted/50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                {feat.icon}
              </div>
              <h3 className="font-display font-semibold text-lg mb-2">
                {feat.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {feat.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto text-center glass rounded-2xl p-12 neon-purple"
        >
          <h2 className="font-display text-3xl font-bold mb-4">
            Ready to build something amazing?
          </h2>
          <p className="text-muted-foreground mb-8">
            Join thousands of young developers writing the code that powers
            tomorrow.
          </p>
          <Button
            size="lg"
            onClick={() => onNavigate("ide")}
            className="bg-secondary text-secondary-foreground hover:bg-secondary/90 neon-purple font-semibold px-10 text-base"
          >
            <Terminal size={18} className="mr-2" /> Open IDE Now
          </Button>
        </motion.div>
      </section>
    </div>
  );
}

// ===================== IDE PAGE =====================
interface IDEPageProps {
  projects: Project[];
  editorCode: string;
  setEditorCode: (c: string) => void;
  language: string;
  onLanguageChange: (l: string) => void;
  projectName: string;
  setProjectName: (n: string) => void;
  selectedProject: Project | null;
  onRun: () => void;
  onSave: () => void;
  onNewProject: () => void;
  onLoadProject: (p: Project) => void;
  onDeleteProject: (id: bigint, e: React.MouseEvent) => void;
  previewOutput: string;
  showPreview: boolean;
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
  isSaving: boolean;
}

function IDEPage({
  projects,
  editorCode,
  setEditorCode,
  language,
  onLanguageChange,
  projectName,
  setProjectName,
  selectedProject,
  onRun,
  onSave,
  onNewProject,
  onLoadProject,
  onDeleteProject,
  previewOutput,
  showPreview,
  iframeRef,
  isSaving,
}: IDEPageProps) {
  const lineCount = editorCode.split("\n").length;

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="glass border-b border-border/50 px-4 py-2 flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-red-500/80" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
          <div className="w-3 h-3 rounded-full bg-green-500/80" />
        </div>
        <Input
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          className="w-48 h-8 text-sm bg-muted/30 border-border/50 font-mono"
          placeholder="Project name"
        />
        <Select value={language} onValueChange={onLanguageChange}>
          <SelectTrigger
            data-ocid="ide.language_select"
            className="w-36 h-8 text-sm bg-muted/30 border-border/50"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="javascript">JavaScript</SelectItem>
            <SelectItem value="python">Python</SelectItem>
            <SelectItem value="html">HTML</SelectItem>
            <SelectItem value="typescript">TypeScript</SelectItem>
            <SelectItem value="css">CSS</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex items-center gap-2 ml-auto">
          <Button
            data-ocid="ide.run_button"
            size="sm"
            onClick={onRun}
            className="bg-green-600 hover:bg-green-500 text-white h-8 gap-1"
          >
            <Play size={14} /> Run
          </Button>
          <Button
            data-ocid="ide.save_button"
            size="sm"
            variant="outline"
            onClick={onSave}
            disabled={isSaving}
            className="h-8 gap-1 border-primary/40 text-primary hover:bg-primary/10"
          >
            {isSaving ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Save size={14} />
            )}
            Save
          </Button>
        </div>
      </div>

      {/* 3-column layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: File Explorer */}
        <div className="w-56 border-r border-border/50 flex flex-col glass-light">
          <div className="px-3 py-2 border-b border-border/40 flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Projects
            </span>
            <button
              type="button"
              data-ocid="ide.new_project_button"
              onClick={onNewProject}
              className="w-6 h-6 rounded flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/20 transition-colors"
              title="New Project"
            >
              <Plus size={14} />
            </button>
          </div>
          <ScrollArea className="flex-1 scrollbar-thin">
            {projects.length === 0 ? (
              <div
                className="p-3 text-xs text-muted-foreground text-center mt-4"
                data-ocid="ide.empty_state"
              >
                No projects yet.
                <br />
                Click + to create one.
              </div>
            ) : (
              <div className="p-2 flex flex-col gap-1">
                {projects.map((project, idx) => (
                  <button
                    key={String(project.id)}
                    type="button"
                    data-ocid={`ide.item.${idx + 1}`}
                    onClick={() => onLoadProject(project)}
                    className={`group flex items-center justify-between px-2 py-2 rounded-lg cursor-pointer transition-all text-sm w-full ${
                      selectedProject?.id === project.id
                        ? "bg-primary/20 text-primary border border-primary/30"
                        : "hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Code2 size={12} />
                      <span className="truncate">{project.name}</span>
                    </div>
                    <button
                      type="button"
                      data-ocid={`ide.delete_button.${idx + 1}`}
                      onClick={(e) => onDeleteProject(project.id, e)}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-destructive transition-all"
                    >
                      <Trash2 size={11} />
                    </button>
                  </button>
                ))}
              </div>
            )}
          </ScrollArea>
          <div className="p-3 border-t border-border/40">
            <div className="text-xs text-muted-foreground">
              <span className="text-primary font-mono">{projects.length}</span>{" "}
              projects
            </div>
          </div>
        </div>

        {/* Center: Editor */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 flex overflow-hidden">
            <div className="bg-muted/20 border-r border-border/30 px-3 py-3 text-right select-none min-w-[3rem]">
              <pre className="font-mono text-xs text-muted-foreground/50 leading-[1.6rem]">
                {Array.from({ length: lineCount }, (_, i) => i + 1).join("\n")}
              </pre>
            </div>
            <textarea
              data-ocid="ide.editor"
              value={editorCode}
              onChange={(e) => setEditorCode(e.target.value)}
              className="flex-1 bg-transparent font-mono text-sm text-foreground p-3 resize-none outline-none leading-[1.6rem] scrollbar-thin"
              spellCheck={false}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
            />
          </div>
        </div>

        {/* Right: Preview */}
        <div className="w-80 border-l border-border/50 flex flex-col glass-light">
          <div className="px-3 py-2 border-b border-border/40">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {showPreview ? "Live Preview" : "Output"}
            </span>
          </div>
          <div className="flex-1 overflow-hidden">
            {previewOutput === "" && !showPreview ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-6">
                <Terminal size={32} className="text-muted-foreground/40 mb-3" />
                <p className="text-sm text-muted-foreground">
                  Click Run to execute your code
                </p>
              </div>
            ) : showPreview ? (
              <iframe
                ref={iframeRef}
                className="w-full h-full bg-white"
                title="Live Preview"
                sandbox="allow-scripts"
              />
            ) : (
              <ScrollArea className="h-full scrollbar-thin">
                <pre className="font-mono text-xs text-green-400 p-4 leading-relaxed whitespace-pre-wrap">
                  {previewOutput}
                </pre>
              </ScrollArea>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ===================== DOCS PAGE =====================
interface DocsPageProps {
  docSearch: string;
  setDocSearch: (s: string) => void;
  filteredDocs: typeof DOC_TOPICS;
  expandedDoc: number | null;
  setExpandedDoc: (id: number | null) => void;
}

function DocsPage({
  docSearch,
  setDocSearch,
  filteredDocs,
  expandedDoc,
  setExpandedDoc,
}: DocsPageProps) {
  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="text-center mb-10">
        <h1 className="font-display text-4xl font-bold mb-3">
          <span className="text-primary text-glow-cyan">Documentation</span>{" "}
          Library
        </h1>
        <p className="text-muted-foreground text-lg">
          Master the technologies that power the modern web.
        </p>
      </div>
      <div className="relative mb-8 max-w-xl mx-auto">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          data-ocid="docs.search_input"
          value={docSearch}
          onChange={(e) => setDocSearch(e.target.value)}
          placeholder="Search topics, languages, or tags..."
          className="pl-10 bg-muted/30 border-border/60 h-11"
        />
      </div>
      {filteredDocs.length === 0 ? (
        <div
          className="text-center py-16 text-muted-foreground"
          data-ocid="docs.empty_state"
        >
          <BookOpen size={40} className="mx-auto mb-4 opacity-40" />
          <p>No topics match your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredDocs.map((doc, idx) => (
            <motion.div
              key={doc.id}
              data-ocid={`docs.item.${idx + 1}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="glass rounded-xl overflow-hidden hover:border-primary/40 transition-all duration-200"
            >
              <button
                type="button"
                className="p-5 cursor-pointer w-full text-left"
                onClick={() =>
                  setExpandedDoc(expandedDoc === doc.id ? null : doc.id)
                }
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{doc.icon}</span>
                    <div>
                      <h3 className={`font-display font-semibold ${doc.color}`}>
                        {doc.title}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {doc.lang}
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    size={16}
                    className={`text-muted-foreground transition-transform mt-1 ${
                      expandedDoc === doc.id ? "rotate-90" : ""
                    }`}
                  />
                </div>
                <p className="text-sm text-muted-foreground mb-3">{doc.desc}</p>
                <div className="flex gap-2 flex-wrap">
                  {doc.tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="text-xs bg-muted/50"
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              </button>
              <AnimatePresence>
                {expandedDoc === doc.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="border-t border-border/40 p-4">
                      <pre className="font-mono text-xs text-green-400 bg-muted/30 rounded-lg p-4 overflow-x-auto scrollbar-thin whitespace-pre-wrap">
                        {doc.snippet}
                      </pre>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

// ===================== CHAT PAGE =====================
interface ChatPageProps {
  messages: Array<{ sender: string; content: string; id: number }>;
  chatInput: string;
  setChatInput: (v: string) => void;
  onSend: () => void;
  chatEndRef: React.RefObject<HTMLDivElement | null>;
  isLoading: boolean;
}

function ChatPage({
  messages,
  chatInput,
  setChatInput,
  onSend,
  chatEndRef,
  isLoading,
}: ChatPageProps) {
  return (
    <div className="flex flex-col h-full max-w-3xl mx-auto px-4 py-4">
      <div className="text-center mb-4">
        <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse-glow" />
          <span className="font-display font-semibold text-sm">
            Nexus AI Assistant
          </span>
          <Sparkles size={14} className="text-primary" />
        </div>
      </div>
      <ScrollArea className="flex-1 scrollbar-thin">
        <div className="flex flex-col gap-4 pb-4">
          {messages.map((msg, idx) => (
            <motion.div
              key={msg.id}
              data-ocid={`chat.item.${idx + 1}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${
                msg.sender === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {msg.sender === "ai" && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/60 to-secondary/60 flex items-center justify-center mr-3 mt-1 flex-shrink-0">
                  <Brain size={14} className="text-white" />
                </div>
              )}
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.sender === "user"
                    ? "bg-primary/25 text-foreground border border-primary/30 rounded-tr-sm"
                    : "glass text-foreground rounded-tl-sm"
                }`}
              >
                {msg.content}
              </div>
              {msg.sender === "user" && (
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center ml-3 mt-1 flex-shrink-0">
                  <User size={14} className="text-muted-foreground" />
                </div>
              )}
            </motion.div>
          ))}
          {isLoading && (
            <div className="flex justify-start" data-ocid="chat.loading_state">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/60 to-secondary/60 flex items-center justify-center mr-3">
                <Brain size={14} className="text-white" />
              </div>
              <div className="glass rounded-2xl rounded-tl-sm px-4 py-3">
                <div className="flex gap-1">
                  <div
                    className="w-2 h-2 rounded-full bg-primary animate-bounce"
                    style={{ animationDelay: "0ms" }}
                  />
                  <div
                    className="w-2 h-2 rounded-full bg-primary animate-bounce"
                    style={{ animationDelay: "150ms" }}
                  />
                  <div
                    className="w-2 h-2 rounded-full bg-primary animate-bounce"
                    style={{ animationDelay: "300ms" }}
                  />
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
      </ScrollArea>
      <div className="mt-4 flex gap-3">
        <Input
          data-ocid="chat.input"
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && onSend()}
          placeholder="Ask me about JavaScript, Python, React, debugging..."
          className="flex-1 bg-muted/30 border-border/60 h-12"
        />
        <Button
          data-ocid="chat.submit_button"
          onClick={onSend}
          disabled={!chatInput.trim() || isLoading}
          className="bg-primary text-primary-foreground h-12 px-5 neon-cyan"
        >
          <Send size={16} />
        </Button>
      </div>
      <p className="text-xs text-muted-foreground text-center mt-2">
        Press Enter to send
      </p>
    </div>
  );
}

// ===================== PROFILE PAGE =====================
interface ProfilePageProps {
  profileName: string;
  setProfileName: (v: string) => void;
  profileBio: string;
  setProfileBio: (v: string) => void;
  onSave: () => void;
  isSaving: boolean;
  projectCount: number;
}

function ProfilePage({
  profileName,
  setProfileName,
  profileBio,
  setProfileBio,
  onSave,
  isSaving,
  projectCount,
}: ProfilePageProps) {
  const initials = profileName
    ? profileName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "YD";

  const stats = [
    {
      label: "Projects",
      value: String(projectCount),
      icon: <Code2 size={20} className="text-primary" />,
    },
    {
      label: "Level",
      value: "Learner",
      icon: <Star size={20} className="text-yellow-400" />,
    },
    {
      label: "Status",
      value: "Active",
      icon: <Zap size={20} className="text-green-400" />,
    },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="font-display text-4xl font-bold">
          Your <span className="text-primary text-glow-cyan">Profile</span>
        </h1>
      </div>
      <div className="text-center mb-8">
        <div className="inline-flex w-24 h-24 rounded-full bg-gradient-to-br from-primary/60 to-secondary/60 items-center justify-center text-3xl font-display font-bold text-white neon-cyan mb-4">
          {initials}
        </div>
        <p className="text-muted-foreground text-sm">Young Developer</p>
      </div>
      <div className="grid grid-cols-3 gap-4 mb-10">
        {stats.map((stat) => (
          <div key={stat.label} className="glass rounded-xl p-4 text-center">
            <div className="flex justify-center mb-2">{stat.icon}</div>
            <div className="font-display font-bold text-xl">{stat.value}</div>
            <div className="text-xs text-muted-foreground">{stat.label}</div>
          </div>
        ))}
      </div>
      <div className="glass rounded-xl p-6">
        <h2 className="font-display font-semibold text-lg mb-5">
          Edit Profile
        </h2>
        <div className="space-y-4">
          <div>
            <label
              htmlFor="profile-name"
              className="text-sm text-muted-foreground mb-1.5 block"
            >
              Display Name
            </label>
            <Input
              id="profile-name"
              data-ocid="profile.input"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              placeholder="Your name"
              className="bg-muted/30 border-border/60"
            />
          </div>
          <div>
            <label
              htmlFor="profile-bio"
              className="text-sm text-muted-foreground mb-1.5 block"
            >
              Bio
            </label>
            <Textarea
              id="profile-bio"
              data-ocid="profile.textarea"
              value={profileBio}
              onChange={(e) => setProfileBio(e.target.value)}
              placeholder="Tell us about yourself and what you're building..."
              className="bg-muted/30 border-border/60 resize-none"
              rows={4}
            />
          </div>
          <Button
            data-ocid="profile.save_button"
            onClick={onSave}
            disabled={isSaving}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 neon-cyan font-semibold"
          >
            {isSaving ? (
              <Loader2 size={16} className="animate-spin mr-2" />
            ) : (
              <Save size={16} className="mr-2" />
            )}
            {isSaving ? "Saving..." : "Save Profile"}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ===================== ABOUT PAGE =====================
function AboutPage() {
  const values = [
    {
      icon: "🚀",
      title: "Empower Youth",
      desc: "We believe every young person deserves access to world-class coding tools and education.",
    },
    {
      icon: "🧠",
      title: "AI-First Learning",
      desc: "Integrating AI at every step to make learning faster, more intuitive, and more fun.",
    },
    {
      icon: "🌍",
      title: "Open & Accessible",
      desc: "Building tools that work for everyone, regardless of background or experience level.",
    },
    {
      icon: "⚡",
      title: "Ship Fast, Learn Fast",
      desc: "We believe in hands-on coding. The best way to learn is to build real things.",
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-16"
      >
        <Badge className="mb-4 bg-secondary/20 text-secondary border-secondary/30">
          <Star size={12} className="mr-1" /> Our Story
        </Badge>
        <h1 className="font-display text-5xl font-bold mb-6">
          Building the{" "}
          <span
            style={{
              background:
                "linear-gradient(135deg, oklch(0.72 0.18 200), oklch(0.58 0.2 290))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            next generation
          </span>{" "}
          of developers
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Nexus Studio was born from a simple belief: every young developer
          deserves a professional-grade coding environment that also teaches. We
          combine powerful IDE features with AI-guided learning to make coding
          accessible and exciting.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="glass rounded-2xl p-8 mb-16 text-center neon-cyan"
      >
        <h2 className="font-display text-2xl font-bold mb-4">Our Mission</h2>
        <p className="text-muted-foreground text-lg leading-relaxed max-w-2xl mx-auto">
          To democratize coding education by providing every young developer —
          regardless of background — with tools, AI assistance, and a community
          to build, learn, and grow. Code is the language of the future, and
          we&apos;re here to make sure you speak it fluently.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-16"
      >
        <h2 className="font-display text-3xl font-bold text-center mb-10">
          Meet the <span className="text-primary text-glow-cyan">Founder</span>
        </h2>
        <div className="max-w-md mx-auto">
          <div className="glass rounded-2xl overflow-hidden neon-purple">
            <div className="h-48 overflow-hidden relative">
              <img
                src="/assets/generated/founder-ehan.dim_400x400.jpg"
                alt="Ehan Mohamed P"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
            </div>
            <div className="p-6">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-display text-xl font-bold">
                    Ehan Mohamed P
                  </h3>
                  <p className="text-primary text-sm font-medium">
                    Founder & CEO
                  </p>
                </div>
                <Badge className="bg-secondary/20 text-secondary border-secondary/30">
                  Founder
                </Badge>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                Ehan is a visionary young developer and entrepreneur passionate
                about transforming how the next generation learns to code. With
                a deep belief that technology education should be accessible,
                exciting, and AI-enhanced, he built Nexus Studio to give every
                aspiring developer a world-class environment from day one.
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-2 border-border/60 hover:bg-muted/50"
                >
                  <Github size={14} /> GitHub
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-2 border-border/60 hover:bg-muted/50"
                >
                  <Globe size={14} /> Website
                </Button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <h2 className="font-display text-3xl font-bold text-center mb-10">
          Our <span className="text-secondary text-glow-purple">Values</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {values.map((val, i) => (
            <motion.div
              key={val.title}
              initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-xl p-6 flex gap-4"
            >
              <span className="text-3xl flex-shrink-0">{val.icon}</span>
              <div>
                <h3 className="font-display font-semibold mb-2">{val.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {val.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <NexusApp />
    </QueryClientProvider>
  );
}
