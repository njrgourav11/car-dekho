"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Car,
  UserPreferences,
  RecommendationResult,
  Shortlist,
} from "../types";
import {
  Car as CarIcon,
  Search,
  SlidersHorizontal,
  Plus,
  Check,
  Trash2,
  Send,
  Users,
  Compass,
  Zap,
  Fuel,
  Shield,
  Cpu,
  Smile,
  Share2,
  Bookmark,
  X,
  Star,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
  Clipboard,
  ExternalLink,
  CheckCircle,
  LogIn,
  LogOut,
  User,
} from "lucide-react";
import AuthModal from "./AuthModal";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<
    "landing" | "matchmaker" | "catalog" | "compare" | "chat"
  >("landing");
  
  // App state
  const [cars, setCars] = useState<Car[]>([]);
  const [shortlist, setShortlist] = useState<Car[]>([]);
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);

  // Auth & user state
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [userShortlists, setUserShortlists] = useState<any[]>([]);
  
  // Filters state
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMake, setFilterMake] = useState("all");
  const [filterFuel, setFilterFuel] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [filterMaxPrice, setFilterMaxPrice] = useState(50);
  
  // Quiz state
  const [quizStep, setQuizStep] = useState(1);
  const [quizPreferences, setQuizPreferences] = useState<UserPreferences>({
    useCase: "",
    fuelType: "",
    seating: "",
    budget: "",
    priority: "",
  });
  const [quizResults, setQuizResults] = useState<RecommendationResult[]>([]);
  const [isQuizSubmitting, setIsQuizSubmitting] = useState(false);

  // Chat state
  const [chatMessages, setChatMessages] = useState<
    Array<{ role: "user" | "assistant"; content: string }>
  >([
    {
      role: "assistant",
      content:
        "Hello! I am your **DriveDecision Advisor**. I can help you search, analyze, and compare Indian market cars. Ask me things like:\n\n* **Compare Tata Nexon and Maruti Suzuki Swift**\n* **Show me SUVs under ₹15 Lakhs**\n* **What is the best family car with 7 seats?**",
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Persistence state
  const [shortlistName, setShortlistName] = useState("");
  const [savedShortlistId, setSavedShortlistId] = useState("");
  const [loadShortlistId, setLoadShortlistId] = useState("");
  const [shortlistError, setShortlistError] = useState("");
  const [shortlistSuccess, setShortlistSuccess] = useState("");

  // Load initial car database, auth check and shortlist
  useEffect(() => {
    fetchCars();
    checkAuth();
    const stored = localStorage.getItem("drive_decision_shortlist");
    if (stored) {
      try {
        setShortlist(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse shortlist from localStorage", e);
      }
    }
  }, []);

  const checkAuth = async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated) {
          setUser(data.user);
          fetchUserShortlists();
        }
      }
    } catch (e) {
      console.error("Auth check failed:", e);
    }
  };

  const fetchUserShortlists = async () => {
    try {
      const res = await fetch("/api/shortlist");
      if (res.ok) {
        const data = await res.json();
        setUserShortlists(data);
      }
    } catch (e) {
      console.error("Failed to load user shortlists:", e);
    }
  };

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        setUser(null);
        setUserShortlists([]);
        saveLocalShortlist([]);
        setShortlistSuccess("Logged out successfully.");
      }
    } catch (e) {
      console.error("Logout failed:", e);
    }
  };

  const loadSavedShortlist = (savedList: any) => {
    const loadedCars = savedList.carIds
      .map((id: string) => cars.find((c) => c.id === id))
      .filter(Boolean) as Car[];
    saveLocalShortlist(loadedCars);
    setShortlistSuccess(`Loaded shortlist: "${savedList.name}"`);
  };

  // Save shortlist to local storage whenever it changes
  const saveLocalShortlist = (list: Car[]) => {
    setShortlist(list);
    localStorage.setItem("drive_decision_shortlist", JSON.stringify(list));
  };

  const fetchCars = async () => {
    try {
      const res = await fetch("/api/cars");
      if (res.ok) {
        const data = await res.json();
        setCars(data);
      }
    } catch (e) {
      console.error("Error loading cars list:", e);
    }
  };

  // Scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isChatLoading]);

  // Handle shortlist actions
  const toggleShortlist = (car: Car) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    const exists = shortlist.some((c) => c.id === car.id);
    if (exists) {
      const updated = shortlist.filter((c) => c.id !== car.id);
      saveLocalShortlist(updated);
    } else {
      if (shortlist.length >= 4) {
        alert("You can shortlist a maximum of 4 cars for side-by-side comparison.");
        return;
      }
      const updated = [...shortlist, car];
      saveLocalShortlist(updated);
    }
  };

  // Save Shortlist to Backend (Persistence)
  const handleSaveShortlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setIsAuthModalOpen(true);
      setShortlistError("Please login first to save your shortlist.");
      return;
    }
    if (!shortlistName.trim()) {
      setShortlistError("Please enter a name for your shortlist.");
      return;
    }
    if (shortlist.length === 0) {
      setShortlistError("Your shortlist is empty. Add some cars first!");
      return;
    }
    setShortlistError("");
    setShortlistSuccess("");
    try {
      const res = await fetch("/api/shortlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: shortlistName,
          carIds: shortlist.map((c) => c.id),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setSavedShortlistId(data.id);
        setShortlistSuccess(`Successfully saved! Share ID: ${data.id}`);
        setShortlistName("");
        fetchUserShortlists();
      } else {
        const errData = await res.json();
        setShortlistError(errData.error || "Failed to save shortlist.");
      }
    } catch (err) {
      setShortlistError("Server error. Please try again.");
    }
  };

  // Load Shortlist from Backend (Retrieval)
  const handleLoadShortlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loadShortlistId.trim()) return;
    setShortlistError("");
    setShortlistSuccess("");
    try {
      const res = await fetch(`/api/shortlist?id=${loadShortlistId.trim()}`);
      if (res.ok) {
        const data: Shortlist = await res.json();
        // Resolve car details
        const loadedCars = data.carIds
          .map((id) => cars.find((c) => c.id === id))
          .filter(Boolean) as Car[];
        
        saveLocalShortlist(loadedCars);
        setShortlistSuccess(`Loaded shortlist: "${data.name}"`);
        setLoadShortlistId("");
      } else {
        setShortlistError("Shortlist ID not found.");
      }
    } catch (err) {
      setShortlistError("Failed to fetch shortlist.");
    }
  };

  // Quiz Handling
  const handleQuizChoice = (field: keyof UserPreferences, value: string) => {
    setQuizPreferences((prev) => ({ ...prev, [field]: value }));
  };

  const nextQuizStep = () => {
    setQuizStep((prev) => prev + 1);
  };

  const prevQuizStep = () => {
    setQuizStep((prev) => Math.max(1, prev - 1));
  };

  const submitQuiz = async () => {
    setIsQuizSubmitting(true);
    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(quizPreferences),
      });
      if (res.ok) {
        const data = await res.json();
        setQuizResults(data);
        setQuizStep(6); // Go to results step
      }
    } catch (err) {
      console.error("Quiz submission error:", err);
    } finally {
      setIsQuizSubmitting(false);
    }
  };

  const resetQuiz = () => {
    setQuizPreferences({
      useCase: "",
      fuelType: "",
      seating: "",
      budget: "",
      priority: "",
    });
    setQuizResults([]);
    setQuizStep(1);
  };

  // Chat Handling
  const handleChatSend = async (e?: React.FormEvent, customMsg?: string) => {
    if (e) e.preventDefault();
    const textToSend = customMsg || chatInput;
    if (!textToSend.trim()) return;

    const userMessage = { role: "user" as const, content: textToSend };
    const nextMessages = [...chatMessages, userMessage];
    setChatMessages(nextMessages);
    setChatInput("");
    setIsChatLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });
      if (res.ok) {
        const data = await res.json();
        setChatMessages([
          ...nextMessages,
          { role: "assistant", content: data.text },
        ]);
      } else {
        setChatMessages([
          ...nextMessages,
          {
            role: "assistant",
            content: "Sorry, I encountered an error processing that message.",
          },
        ]);
      }
    } catch (err) {
      setChatMessages([
        ...nextMessages,
        {
          role: "assistant",
          content: "Network error. Please check your connection.",
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Markdown inline rendering helper
  const parseInline = (text: string) => {
    const parts = text.split("**");
    return parts.map((part, i) => {
      if (i % 2 === 1) {
        return (
          <strong key={i} className="text-white font-semibold">
            {part}
          </strong>
        );
      }
      return part;
    });
  };

  // Render markdown with tables/lists
  const renderMarkdown = (text: string) => {
    const lines = text.split("\n");
    let inTable = false;
    let tableHeaders: string[] = [];
    let tableRows: string[][] = [];

    const rendered = lines
      .map((line, idx) => {
        if (line.trim().startsWith("|")) {
          const parts = line
            .split("|")
            .map((p) => p.trim())
            .filter((_, i, arr) => i > 0 && i < arr.length - 1);
          if (line.includes("---")) {
            return null;
          }
          if (!inTable) {
            inTable = true;
            tableHeaders = parts;
            return null;
          } else {
            tableRows.push(parts);
            return null;
          }
        }

        let tableElement = null;
        if (inTable && !line.trim().startsWith("|")) {
          inTable = false;
          const headers = [...tableHeaders];
          const rows = [...tableRows];
          tableHeaders = [];
          tableRows = [];
          tableElement = (
            <div
              key={`table-${idx}`}
              className="overflow-x-auto my-4 rounded-lg border border-zinc-800"
            >
              <table className="min-w-full divide-y divide-zinc-800 text-sm">
                <thead className="bg-zinc-900/50">
                  <tr>
                    {headers.map((h, i) => (
                      <th
                        key={i}
                        className="px-4 py-3 text-left font-semibold text-zinc-200"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/50 bg-zinc-950/20">
                  {rows.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className="hover:bg-zinc-900/20 transition-colors"
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className="px-4 py-2.5 text-zinc-300 font-medium"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        let content: React.ReactNode = line;

        if (line.startsWith("### ")) {
          content = (
            <h3 className="text-lg font-bold text-white mt-4 mb-2">
              {line.replace("### ", "")}
            </h3>
          );
        } else if (line.startsWith("#### ")) {
          content = (
            <h4 className="text-base font-semibold text-zinc-200 mt-3 mb-1.5">
              {line.replace("#### ", "")}
            </h4>
          );
        } else if (line.startsWith("- ") || line.startsWith("* ")) {
          const itemText = line.substring(2);
          content = (
            <li className="text-sm text-zinc-300 ml-4 list-disc py-0.5">
              {parseInline(itemText)}
            </li>
          );
        } else if (line.match(/^\d+\.\s/)) {
          const itemText = line.replace(/^\d+\.\s/, "");
          content = (
            <li className="text-sm text-zinc-300 ml-4 list-decimal py-0.5">
              {parseInline(itemText)}
            </li>
          );
        } else if (line.trim() === "") {
          content = <div className="h-2" />;
        } else {
          content = (
            <p className="text-sm text-zinc-300 leading-relaxed my-1.5">
              {parseInline(line)}
            </p>
          );
        }

        if (tableElement) {
          return (
            <div key={idx}>
              {tableElement}
              {content}
            </div>
          );
        }
        return <div key={idx}>{content}</div>;
      })
      .filter((el) => el !== null);

    return <div className="space-y-1">{rendered}</div>;
  };

  // Filter Logic for catalog
  const filteredCars = cars.filter((car) => {
    const matchesSearch =
      car.make.toLowerCase().includes(searchQuery.toLowerCase()) ||
      car.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
      car.features.some((f) => f.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesMake = filterMake === "all" || car.make.toLowerCase() === filterMake.toLowerCase();
    const matchesFuel = filterFuel === "all" || car.fuelType.toLowerCase() === filterFuel.toLowerCase();
    const matchesType = filterType === "all" || car.type.toLowerCase() === filterType.toLowerCase();
    const matchesPrice = car.price <= filterMaxPrice;

    return matchesSearch && matchesMake && matchesFuel && matchesType && matchesPrice;
  });

  // Extract unique makes for filters
  const uniqueMakes = Array.from(new Set(cars.map((c) => c.make)));

  // Render locked state card
  const renderLockedState = (title: string, desc: string, icon: React.ReactNode) => {
    return (
      <div className="max-w-md mx-auto text-center py-16 px-6 border border-zinc-900 bg-zinc-900/30 rounded-3xl space-y-6 glass-panel animate-fade-in my-12">
        <div className="p-4 bg-indigo-600/10 rounded-2xl border border-indigo-500/20 inline-block text-indigo-400">
          {icon}
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-bold text-white">{title}</h3>
          <p className="text-sm text-zinc-500 leading-relaxed">{desc}</p>
        </div>
        <button
          onClick={() => setIsAuthModalOpen(true)}
          className="px-6 py-3 rounded-xl text-xs font-bold text-white accent-gradient-btn flex items-center justify-center gap-1.5 mx-auto"
        >
          <LogIn className="w-4 h-4" />
          Sign In or Register
        </button>
      </div>
    );
  };

  return (
    <div className="flex flex-col min-h-screen bg-zinc-950 text-zinc-100 antialiased selection:bg-indigo-500/30">
      
      {/* Premium Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div
            className="flex items-center gap-2.5 cursor-pointer group"
            onClick={() => setActiveTab("landing")}
          >
            <div className="p-2 bg-indigo-600/10 rounded-xl border border-indigo-500/20 group-hover:bg-indigo-600/20 transition-all duration-300">
              <CarIcon className="w-6 h-6 text-indigo-400 group-hover:scale-110 transition-transform duration-300" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-white group-hover:text-indigo-300 transition-colors">
                Drive<span className="text-indigo-400">Decision</span>
              </span>
              <p className="text-[10px] text-zinc-500 font-medium tracking-wider uppercase -mt-0.5">
                Car Shortlist Advisor
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1.5">
            {[
              { id: "matchmaker", label: "Matchmaker Quiz" },
              { id: "catalog", label: "Explore Cars" },
              { id: "compare", label: "My Shortlist" },
              { id: "chat", label: "AI Advisor" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 text-sm font-medium rounded-xl transition-all ${
                  activeTab === tab.id
                    ? "bg-indigo-600/10 border border-indigo-500/30 text-indigo-300"
                    : "text-zinc-400 border border-transparent hover:text-zinc-200 hover:bg-zinc-900"
                }`}
              >
                {tab.label}
                {tab.id === "compare" && shortlist.length > 0 && (
                  <span className="ml-2 px-1.5 py-0.5 text-xs font-bold rounded-full bg-indigo-500 text-white leading-none">
                    {shortlist.length}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Shortlist Counter & User Profile Login/Logout Button */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab("compare")}
              className="relative p-2.5 rounded-xl border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-900 text-zinc-300 hover:text-white transition-colors"
              title="View Shortlist"
            >
              <Bookmark className="w-5 h-5" />
              {shortlist.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 flex items-center justify-center text-[10px] font-bold rounded-full bg-indigo-500 text-white animate-pulse-glow">
                  {shortlist.length}
                </span>
              )}
            </button>

            {user ? (
              <div className="flex items-center gap-3.5 pl-2 border-l border-zinc-900">
                <div className="hidden sm:block text-right">
                  <p className="text-xs font-bold text-white leading-none">{user.name}</p>
                  <p className="text-[10px] text-zinc-500 font-semibold mt-0.5">{user.email}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2.5 rounded-xl border border-zinc-800 bg-zinc-900/50 hover:bg-red-500/10 hover:border-red-500/20 text-zinc-400 hover:text-red-400 transition-all flex items-center gap-1.5 text-xs font-semibold"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-white accent-gradient-btn flex items-center gap-1.5"
              >
                <LogIn className="w-4 h-4" />
                Login / Register
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        
        {/* 1. LANDING VIEW */}
        {activeTab === "landing" && (
          <div className="space-y-16 animate-fade-in py-6">
            
            {/* Hero Section */}
            <div className="relative overflow-hidden rounded-3xl border border-zinc-900 bg-zinc-900/10 gradient-bg p-8 sm:p-12 md:p-16 flex flex-col md:flex-row items-center gap-12">
              <div className="flex-1 space-y-6 text-center md:text-left">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 border border-indigo-500/20 text-indigo-300">
                  <Star className="w-3.5 h-3.5 fill-indigo-400" />
                  Your Ultimate Car Matching Guide
                </span>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
                  Go from <span className="gradient-text">confused</span> to{" "}
                  <span className="text-indigo-400">confident</span> in minutes.
                </h1>
                <p className="text-lg text-zinc-400 max-w-xl">
                  Too many specs? Overwhelming prices? Tell us what you need, and
                  we'll construct your perfect, tailored car shortlist.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start pt-2">
                  <button
                    onClick={() => setActiveTab("matchmaker")}
                    className="px-6 py-3.5 rounded-xl text-base font-semibold text-white accent-gradient-btn flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Start Matchmaker Quiz
                    <Compass className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setActiveTab("catalog")}
                    className="px-6 py-3.5 rounded-xl text-base font-semibold border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-900 hover:text-white text-zinc-300 transition-all flex items-center justify-center gap-2"
                  >
                    Browse Catalog
                    <SlidersHorizontal className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              {/* Feature Cards Showcase */}
              <div className="flex-1 w-full max-w-md grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    icon: Compass,
                    title: "Smart Quiz",
                    desc: "Answer 5 lifestyle questions to filter the models.",
                  },
                  {
                    icon: SlidersHorizontal,
                    title: "Side-by-side spec",
                    desc: "Compare safety ratings, power, cargo space directly.",
                  },
                  {
                    icon: Cpu,
                    title: "AI Chat Advisor",
                    desc: "Ask granular questions and get structured stats.",
                  },
                  {
                    icon: Bookmark,
                    title: "Shortlist share",
                    desc: "Save your shortlist and load it dynamically anywhere.",
                  },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl border border-zinc-900 bg-zinc-900/40 hover:border-zinc-800 transition-colors"
                  >
                    <item.icon className="w-6 h-6 text-indigo-400 mb-3" />
                    <h3 className="font-semibold text-white text-sm mb-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-zinc-500 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Catalog Preview Grid */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white">Popular Models</h2>
                  <p className="text-sm text-zinc-500">
                    A glance at high-demand vehicles in our research dataset.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("catalog")}
                  className="text-sm text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1 group"
                >
                  View All Cars
                  <X className="w-4 h-4 rotate-180 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {cars.slice(0, 3).map((car) => (
                  <div
                    key={car.id}
                    className="group rounded-2xl border border-zinc-900 bg-zinc-900/30 overflow-hidden glass-panel-hover flex flex-col"
                  >
                    <div className="relative h-48 w-full bg-zinc-950">
                      <img
                        src={car.image}
                        alt={`${car.make} ${car.model}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                      />
                      <div className="absolute top-3 right-3 bg-zinc-950/70 backdrop-blur-md px-2.5 py-1 rounded-lg border border-zinc-800 text-[10px] font-bold text-indigo-300 tracking-wide uppercase">
                        {car.fuelType}
                      </div>
                    </div>
                    <div className="p-5 flex-grow flex flex-col justify-between">
                      <div>
                        <span className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">
                          {car.make}
                        </span>
                        <h3 className="text-lg font-bold text-white mb-2 leading-tight">
                          {car.model}
                        </h3>
                        <p className="text-xl font-extrabold text-indigo-400 mb-4">
                          ₹{car.price} Lakh
                        </p>
                        <div className="grid grid-cols-2 gap-y-2 gap-x-4 border-t border-zinc-900 pt-3 text-xs text-zinc-400">
                          <div>
                            <span className="text-zinc-600 block">Seating</span>
                            <span className="font-semibold text-zinc-300">{car.specs.seating} seats</span>
                          </div>
                          <div>
                            <span className="text-zinc-600 block">Engine</span>
                            <span className="font-semibold text-zinc-300">{car.specs.horsepower} HP</span>
                          </div>
                          <div>
                            <span className="text-zinc-600 block">Safety</span>
                            <span className="font-semibold text-zinc-300">{car.specs.safety}/5 Stars</span>
                          </div>
                          <div>
                            <span className="text-zinc-600 block">Mileage</span>
                            <span className="font-semibold text-zinc-300 truncate block max-w-[120px]">{car.specs.mileage}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-6">
                        <button
                          onClick={() => setSelectedCar(car)}
                          className="flex-1 px-4 py-2 border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-900 hover:text-white rounded-xl text-xs font-semibold text-zinc-300 transition-colors"
                        >
                          View Specs
                        </button>
                        <button
                          onClick={() => toggleShortlist(car)}
                          className={`p-2.5 rounded-xl border transition-colors ${
                            shortlist.some((c) => c.id === car.id)
                              ? "bg-indigo-600/20 border-indigo-500/50 text-indigo-300 hover:bg-indigo-600/30"
                              : "bg-zinc-900 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800 text-zinc-400 hover:text-white"
                          }`}
                        >
                          <Bookmark className="w-4 h-4 fill-current" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 2. MATCHMAKER WIZARD VIEW */}
        {activeTab === "matchmaker" && !user &&
          renderLockedState(
            "Personalized Car Matchmaker",
            "Answer lifestyle questions and get a dynamically ranked compatibility list of vehicles matching your needs. Sign up to start your matching session.",
            <Compass className="w-10 h-10" />
          )
        }
        {activeTab === "matchmaker" && user && (
          <div className="max-w-3xl mx-auto animate-fade-in py-6 space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-extrabold text-white">Car Matchmaker</h2>
              <p className="text-sm text-zinc-400 max-w-md mx-auto">
                Answer 5 simple questions about your lifestyle and preferences, and
                we'll rank all cars by compatibility.
              </p>
            </div>

            {/* Progress indicator */}
            {quizStep <= 5 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                  <span>Step {quizStep} of 5</span>
                  <span>
                    {Math.round(((quizStep - 1) / 5) * 100)}% Complete
                  </span>
                </div>
                <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 transition-all duration-300 rounded-full"
                    style={{ width: `${(quizStep / 5) * 100}%` }}
                  />
                </div>
              </div>
            )}

            {/* QUIZ STEP CARD CONTROLLER */}
            <div className="p-6 sm:p-8 rounded-3xl border border-zinc-900 bg-zinc-900/30 glass-panel">
              
              {/* Step 1: Use Case */}
              {quizStep === 1 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold text-white text-center">
                    What will be the primary use case of this vehicle?
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { id: "Commute", icon: CarIcon, title: "Daily Commute", desc: "Focuses on fuel efficiency, parking, and daily comfort." },
                      { id: "Family", icon: Users, title: "Family Hauler", desc: "Prioritizes safety, cargo capacity, and seat space." },
                      { id: "Adventure", icon: Compass, title: "Adventure & Outdoors", desc: "Built for camping trails, road trips, and rougher weather." },
                      { id: "Performance", icon: Zap, title: "Thrills & Speed", desc: "Designed for high horsepower, sharp handling, and sporty aesthetics." },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => handleQuizChoice("useCase", opt.id)}
                        className={`p-5 rounded-2xl border text-left flex gap-4 transition-all duration-200 hover:bg-zinc-900/50 ${
                          quizPreferences.useCase === opt.id
                            ? "bg-indigo-600/10 border-indigo-500 text-indigo-300"
                            : "bg-zinc-950/40 border-zinc-900 text-zinc-400"
                        }`}
                      >
                        <div className="p-3 bg-zinc-900 rounded-xl">
                          <opt.icon className="w-6 h-6 text-indigo-400" />
                        </div>
                        <div>
                          <h4 className="font-bold text-white">{opt.title}</h4>
                          <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">{opt.desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 2: Fuel Type */}
              {quizStep === 2 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold text-white text-center">
                    What is your preferred engine or power source?
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { id: "Electric", icon: Zap, title: "Pure Electric (EV)", desc: "Zero tailpipe emissions, home charging, zippy speed." },
                      { id: "Hybrid", icon: Smile, title: "Hybrid / PHEV", desc: "Gas combined with battery, saves fuel with gas backup." },
                      { id: "Petrol", icon: Fuel, title: "Traditional Gas / Petrol", desc: "Lower upfront prices, quick standard refueling." },
                      { id: "No Preference", icon: Star, title: "No Preference", desc: "Open to any engine type that matches budget/lifestyle." },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => handleQuizChoice("fuelType", opt.id)}
                        className={`p-5 rounded-2xl border text-left flex gap-4 transition-all duration-200 hover:bg-zinc-900/50 ${
                          quizPreferences.fuelType === opt.id
                            ? "bg-indigo-600/10 border-indigo-500 text-indigo-300"
                            : "bg-zinc-950/40 border-zinc-900 text-zinc-400"
                        }`}
                      >
                        <div className="p-3 bg-zinc-900 rounded-xl">
                          <opt.icon className="w-6 h-6 text-indigo-400" />
                        </div>
                        <div>
                          <h4 className="font-bold text-white">{opt.title}</h4>
                          <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">{opt.desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 3: Seating */}
              {quizStep === 3 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold text-white text-center">
                    How many seats do you need regularly?
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                      { id: "2-4", title: "2 to 4 Seats", desc: "Coupes, compact crossovers, hatchbacks." },
                      { id: "5", title: "5 Seats", desc: "Standard sedans, crossovers, mid-size SUVs." },
                      { id: "7+", title: "7+ Seats", desc: "Large 3-row family vehicles and haulers." },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => handleQuizChoice("seating", opt.id)}
                        className={`p-6 rounded-2xl border text-center flex flex-col items-center justify-center gap-3 transition-all duration-200 hover:bg-zinc-900/50 ${
                          quizPreferences.seating === opt.id
                            ? "bg-indigo-600/10 border-indigo-500 text-indigo-300"
                            : "bg-zinc-950/40 border-zinc-900 text-zinc-400"
                        }`}
                      >
                        <Users className="w-8 h-8 text-indigo-400" />
                        <div>
                          <h4 className="font-bold text-white text-sm">{opt.title}</h4>
                          <p className="text-[11px] text-zinc-500 mt-1">{opt.desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 4: Budget */}
              {quizStep === 4 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold text-white text-center">
                    What is your targeted price range?
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { id: "under-10l", title: "Under ₹10 Lakhs", desc: "Economical hatchback & entry SUVs." },
                      { id: "10l-20l", title: "₹10L - ₹20 Lakhs", desc: "Popular mid-size SUVs & sedans." },
                      { id: "20l-35l", title: "₹20L - ₹35 Lakhs", desc: "Premium feature-loaded & hybrid SUVs." },
                      { id: "luxury", title: "₹35 Lakhs+", desc: "Luxury class & high capability 4x4s." },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => handleQuizChoice("budget", opt.id)}
                        className={`p-5 rounded-2xl border text-center flex flex-col items-center justify-center gap-3 transition-all duration-200 hover:bg-zinc-900/50 ${
                          quizPreferences.budget === opt.id
                            ? "bg-indigo-600/10 border-indigo-500 text-indigo-300"
                            : "bg-zinc-950/40 border-zinc-900 text-zinc-400"
                        }`}
                      >
                        <span className="text-xl font-extrabold text-indigo-400">
                          {opt.id === "under-10l" ? "<₹10L" : opt.id === "10l-20l" ? "₹10-20L" : opt.id === "20l-35l" ? "₹20-35L" : "₹35L+"}
                        </span>
                        <div>
                          <h4 className="font-bold text-white text-xs">{opt.title}</h4>
                          <p className="text-[10px] text-zinc-500 mt-1 leading-relaxed">{opt.desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 5: Priority */}
              {quizStep === 5 && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold text-white text-center">
                    What is the single most important factor for you?
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    {[
                      { id: "Safety", icon: Shield, label: "Safety First" },
                      { id: "Technology", icon: Cpu, label: "Tech & Screen" },
                      { id: "Fuel Efficiency", icon: Fuel, label: "Fuel/Range" },
                      { id: "Performance", icon: Zap, label: "Fast Engine" },
                      { id: "Comfort", icon: Smile, label: "Plush Ride" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => handleQuizChoice("priority", opt.id)}
                        className={`p-4 rounded-xl border text-center flex flex-col items-center justify-center gap-2 transition-all duration-200 hover:bg-zinc-900/50 ${
                          quizPreferences.priority === opt.id
                            ? "bg-indigo-600/10 border-indigo-500 text-indigo-300"
                            : "bg-zinc-950/40 border-zinc-900 text-zinc-400"
                        }`}
                      >
                        <opt.icon className="w-6 h-6 text-indigo-400" />
                        <span className="font-semibold text-xs text-white">{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quiz step footer navigation */}
              {quizStep <= 5 && (
                <div className="flex justify-between items-center border-t border-zinc-900 mt-8 pt-6">
                  <button
                    onClick={prevQuizStep}
                    disabled={quizStep === 1}
                    className={`px-5 py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                      quizStep === 1
                        ? "border-transparent text-zinc-700 cursor-not-allowed"
                        : "border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-900"
                    }`}
                  >
                    Back
                  </button>

                  {quizStep < 5 ? (
                    <button
                      onClick={nextQuizStep}
                      disabled={
                        (quizStep === 1 && !quizPreferences.useCase) ||
                        (quizStep === 2 && !quizPreferences.fuelType) ||
                        (quizStep === 3 && !quizPreferences.seating) ||
                        (quizStep === 4 && !quizPreferences.budget)
                      }
                      className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white accent-gradient-btn disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                    >
                      Continue
                    </button>
                  ) : (
                    <button
                      onClick={submitQuiz}
                      disabled={!quizPreferences.priority || isQuizSubmitting}
                      className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white accent-gradient-btn disabled:opacity-50 flex items-center gap-1.5"
                    >
                      {isQuizSubmitting ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          Finding matches...
                        </>
                      ) : (
                        "Generate Shortlist"
                      )}
                    </button>
                  )}
                </div>
              )}

              {/* Step 6: Quiz Results */}
              {quizStep === 6 && (
                <div className="space-y-8 animate-fade-in">
                  <div className="text-center space-y-2">
                    <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto" />
                    <h3 className="text-2xl font-bold text-white">Your Best Matches</h3>
                    <p className="text-sm text-zinc-500">
                      Based on your preferences, we ranked the dataset. Below are your top options.
                    </p>
                  </div>

                  <div className="space-y-4">
                    {quizResults.slice(0, 3).map((result, idx) => (
                      <div
                        key={result.car.id}
                        className="p-5 rounded-2xl border border-zinc-900 bg-zinc-900/30 flex flex-col md:flex-row items-center gap-6 hover:border-zinc-800 transition-colors"
                      >
                        {/* Car Thumbnail */}
                        <div className="w-full md:w-44 h-32 rounded-xl overflow-hidden bg-zinc-950 flex-shrink-0">
                          <img
                            src={result.car.image}
                            alt={result.car.model}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        {/* Match Details */}
                        <div className="flex-grow space-y-3 w-full">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">
                                  {result.car.make}
                                </span>
                                <span className="text-xs bg-indigo-500/10 text-indigo-300 px-1.5 py-0.5 rounded font-bold">
                                  Rank #{idx + 1}
                                </span>
                              </div>
                              <h4 className="text-lg font-bold text-white leading-tight">
                                {result.car.model}{" "}
                                <span className="text-xs font-normal text-zinc-500">
                                  ({result.car.variant})
                                </span>
                              </h4>
                            </div>
                            <div className="text-right">
                              <span className="inline-block px-3 py-1 rounded-full text-xs font-extrabold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
                                {result.matchScore}% Match
                              </span>
                              <p className="text-lg font-extrabold text-white mt-0.5">
                                ₹{result.car.price} Lakh
                              </p>
                            </div>
                          </div>

                          {/* Match reasons */}
                          <div className="space-y-1">
                            {result.matchReasons.map((reason, rIdx) => (
                              <div key={rIdx} className="flex items-start gap-2 text-xs text-zinc-400">
                                <Check className="w-3.5 h-3.5 text-emerald-500 mt-0.5 flex-shrink-0" />
                                <span>{reason}</span>
                              </div>
                            ))}
                          </div>

                          {/* Quick specs */}
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-zinc-500 border-t border-zinc-900/50 pt-2">
                            <span>Engine: <strong className="text-zinc-400">{result.car.specs.horsepower} HP</strong></span>
                            <span>Seating: <strong className="text-zinc-400">{result.car.specs.seating} seats</strong></span>
                            <span>Mileage: <strong className="text-zinc-400">{result.car.specs.mileage}</strong></span>
                            <span>Safety: <strong className="text-zinc-400">{result.car.specs.safety}⭐</strong></span>
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="flex md:flex-col gap-2 w-full md:w-auto">
                          <button
                            onClick={() => setSelectedCar(result.car)}
                            className="flex-1 md:w-32 px-3 py-2 text-xs font-semibold rounded-xl border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-900 text-zinc-300 hover:text-white transition-colors text-center"
                          >
                            Details
                          </button>
                          <button
                            onClick={() => toggleShortlist(result.car)}
                            className={`flex-1 md:w-32 px-3 py-2 text-xs font-bold rounded-xl border transition-all ${
                              shortlist.some((c) => c.id === result.car.id)
                                ? "bg-indigo-600/20 border-indigo-500/50 text-indigo-300"
                                : "bg-indigo-600 hover:bg-indigo-700 text-white border-transparent"
                            }`}
                          >
                            {shortlist.some((c) => c.id === result.car.id) ? "Shortlisted" : "Shortlist"}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-4 justify-center border-t border-zinc-900 pt-6">
                    <button
                      onClick={resetQuiz}
                      className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-900 transition-all flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-4 h-4" />
                      Retake Quiz
                    </button>
                    <button
                      onClick={() => setActiveTab("compare")}
                      className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white accent-gradient-btn"
                    >
                      Go to Compare Shortlist ({shortlist.length})
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

        {/* 3. EXPLORE CATALOG VIEW */}
        {activeTab === "catalog" && (
          <div className="space-y-8 animate-fade-in py-6">
            
            {/* Filter Bar */}
            <div className="p-6 rounded-3xl border border-zinc-900 bg-zinc-900/30 glass-panel space-y-6">
              <div className="flex flex-col md:flex-row gap-4">
                
                {/* Search query */}
                <div className="flex-grow relative">
                  <Search className="absolute left-3 top-3 w-5 h-5 text-zinc-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by brand, model, features (e.g. AWD, Autopilot)..."
                    className="w-full pl-10 pr-4 py-2.5 bg-zinc-950 border border-zinc-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl text-sm outline-none transition-all placeholder:text-zinc-600 text-white"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {/* Make select */}
                  <select
                    value={filterMake}
                    onChange={(e) => setFilterMake(e.target.value)}
                    className="px-3 py-2 bg-zinc-950 border border-zinc-900 text-sm rounded-xl text-zinc-300 outline-none focus:border-indigo-500"
                  >
                    <option value="all">Make: All</option>
                    {uniqueMakes.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>

                  {/* Fuel select */}
                  <select
                    value={filterFuel}
                    onChange={(e) => setFilterFuel(e.target.value)}
                    className="px-3 py-2 bg-zinc-950 border border-zinc-900 text-sm rounded-xl text-zinc-300 outline-none focus:border-indigo-500"
                  >
                    <option value="all">Fuel: All</option>
                    <option value="electric">Electric</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="petrol">Petrol</option>
                  </select>

                  {/* Category select */}
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="px-3 py-2 bg-zinc-950 border border-zinc-900 text-sm rounded-xl text-zinc-300 outline-none focus:border-indigo-500"
                  >
                    <option value="all">Category: All</option>
                    <option value="suv">SUV</option>
                    <option value="sedan">Sedan</option>
                    <option value="hatchback">Hatchback</option>
                    <option value="pickup">Pickup</option>
                  </select>
                </div>
              </div>

              {/* Price range slider */}
              <div className="border-t border-zinc-900 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-grow space-y-2 max-w-md">
                  <div className="flex justify-between text-xs font-semibold text-zinc-500">
                    <span>Max Price</span>
                    <span className="text-indigo-400 font-extrabold">
                      ₹{filterMaxPrice} Lakh
                    </span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="50"
                    step="1"
                    value={filterMaxPrice}
                    onChange={(e) => setFilterMaxPrice(Number(e.target.value))}
                    className="w-full accent-indigo-500 bg-zinc-900 h-1.5 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setFilterMake("all");
                      setFilterFuel("all");
                      setFilterType("all");
                      setFilterMaxPrice(50);
                    }}
                    className="px-4 py-2 border border-zinc-800 text-xs font-semibold text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-900 transition-colors"
                  >
                    Clear Filters
                  </button>
                  <div className="px-4 py-2 border border-transparent bg-zinc-900/50 text-xs font-semibold text-zinc-500 rounded-xl">
                    Showing {filteredCars.length} of {cars.length} cars
                  </div>
                </div>
              </div>

            </div>

            {/* Car Cards Grid */}
            {filteredCars.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCars.map((car) => (
                  <div
                    key={car.id}
                    className="group rounded-2xl border border-zinc-900 bg-zinc-900/30 overflow-hidden glass-panel-hover flex flex-col"
                  >
                    <div className="relative h-48 w-full bg-zinc-950">
                      <img
                        src={car.image}
                        alt={`${car.make} ${car.model}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                      />
                      <div className="absolute top-3 right-3 bg-zinc-950/70 backdrop-blur-md px-2.5 py-1 rounded-lg border border-zinc-800 text-[10px] font-bold text-indigo-300 tracking-wide uppercase">
                        {car.fuelType}
                      </div>
                    </div>
                    <div className="p-5 flex-grow flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">
                            {car.make}
                          </span>
                          <span className="text-xs text-zinc-500 font-medium">
                            {car.type}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-white mb-2 leading-tight">
                          {car.model}
                        </h3>
                        <p className="text-xl font-extrabold text-indigo-400 mb-4">
                          ₹{car.price} Lakh
                        </p>
                        
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {car.features.slice(0, 3).map((f) => (
                            <span
                              key={f}
                              className="text-[10px] px-2 py-0.5 bg-zinc-900 text-zinc-400 rounded-md font-medium"
                            >
                              {f}
                            </span>
                          ))}
                          {car.features.length > 3 && (
                            <span className="text-[10px] px-1.5 py-0.5 bg-zinc-900 text-zinc-600 rounded-md">
                              +{car.features.length - 3}
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-y-2 gap-x-4 border-t border-zinc-900/60 pt-3 text-xs text-zinc-400">
                          <div>
                            <span className="text-zinc-600 block">Seating</span>
                            <span className="font-semibold text-zinc-300">{car.specs.seating} seats</span>
                          </div>
                          <div>
                            <span className="text-zinc-600 block">Engine</span>
                            <span className="font-semibold text-zinc-300">{car.specs.horsepower} HP</span>
                          </div>
                          <div>
                            <span className="text-zinc-600 block">Safety</span>
                            <span className="font-semibold text-zinc-300">{car.specs.safety}⭐ NHTSA</span>
                          </div>
                          <div>
                            <span className="text-zinc-600 block">Economy</span>
                            <span className="font-semibold text-zinc-300 truncate block max-w-[125px]">{car.specs.mileage}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex gap-2 mt-6">
                        <button
                          onClick={() => setSelectedCar(car)}
                          className="flex-1 px-4 py-2 border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-900 hover:text-white rounded-xl text-xs font-semibold text-zinc-300 transition-colors"
                        >
                          View Specs
                        </button>
                        <button
                          onClick={() => toggleShortlist(car)}
                          className={`p-2.5 rounded-xl border transition-colors ${
                            shortlist.some((c) => c.id === car.id)
                              ? "bg-indigo-600/20 border-indigo-500/50 text-indigo-300 hover:bg-indigo-600/30"
                              : "bg-zinc-900 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800 text-zinc-400 hover:text-white"
                          }`}
                        >
                          <Bookmark className="w-4 h-4 fill-current" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-16 border border-dashed border-zinc-900 rounded-3xl text-center space-y-3">
                <CarIcon className="w-12 h-12 text-zinc-700 mx-auto" />
                <h3 className="font-bold text-white">No cars match these filters</h3>
                <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                  Try broadening your search criteria or resetting filters to check other vehicles.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setFilterMake("all");
                    setFilterFuel("all");
                    setFilterType("all");
                    setFilterMaxPrice(50);
                  }}
                  className="px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-xs font-semibold text-zinc-300 hover:text-white"
                >
                  Reset All Filters
                </button>
              </div>
            )}
          </div>
        )}

        {/* 4. SHORTLIST & COMPARE VIEW */}
        {activeTab === "compare" && !user &&
          renderLockedState(
            "Shortlist Comparison Matrix",
            "Add up to 4 models from the catalog to see side-by-side technical specs, safety stars, pros/cons, and expert score comparisons. Join us to start shortlisting.",
            <Bookmark className="w-10 h-10" />
          )
        }
        {activeTab === "compare" && user && (
          <div className="space-y-8 animate-fade-in py-6">
            
            {/* Compare Header Panel */}
            <div className="p-6 rounded-3xl border border-zinc-900 bg-zinc-900/30 flex flex-col md:flex-row md:items-center justify-between gap-6 glass-panel">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-white">My Shortlist Comparison</h2>
                <p className="text-xs text-zinc-500">
                  Compare specs side-by-side. Save shortlists to share or retrieve later.
                </p>
              </div>

              {/* Retrieval box */}
              <form onSubmit={handleLoadShortlist} className="flex gap-2">
                <input
                  type="text"
                  value={loadShortlistId}
                  onChange={(e) => setLoadShortlistId(e.target.value)}
                  placeholder="Enter Shortlist ID"
                  className="px-3 py-2 bg-zinc-950 border border-zinc-900 focus:border-indigo-500 rounded-xl text-xs outline-none text-white w-40"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-zinc-900 border border-zinc-800 text-xs font-bold text-zinc-300 hover:text-white rounded-xl hover:bg-zinc-800"
                >
                  Load
                </button>
              </form>
            </div>

            {/* Error / Success Toast alerts */}
            {(shortlistError || shortlistSuccess) && (
              <div
                className={`p-4 rounded-xl border text-xs font-semibold flex items-center justify-between ${
                  shortlistError
                    ? "bg-red-500/10 border-red-500/20 text-red-400"
                    : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                }`}
              >
                <span>{shortlistError || shortlistSuccess}</span>
                <button
                  onClick={() => {
                    setShortlistError("");
                    setShortlistSuccess("");
                  }}
                  className="text-zinc-500 hover:text-zinc-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Comparison Grid */}
            {shortlist.length > 0 ? (
              <div className="space-y-8">
                
                {/* Scrollable spec wrapper */}
                <div className="overflow-x-auto rounded-2xl border border-zinc-900">
                  <table className="min-w-full divide-y divide-zinc-900 text-sm">
                    <thead>
                      <tr className="bg-zinc-900/30 divide-x divide-zinc-900">
                        <th className="px-6 py-4 text-left text-xs font-bold text-zinc-500 uppercase tracking-wider w-48">
                          Specifications
                        </th>
                        {shortlist.map((car) => (
                          <th key={car.id} className="px-6 py-4 text-left w-64">
                            <div className="flex items-center justify-between gap-3">
                              <div>
                                <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">
                                  {car.make}
                                </span>
                                <h4 className="font-bold text-white text-sm">
                                  {car.model}
                                </h4>
                              </div>
                              <button
                                onClick={() => toggleShortlist(car)}
                                className="text-zinc-600 hover:text-red-400 p-1 hover:bg-zinc-900 rounded transition-colors"
                                title="Remove from shortlist"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-900 bg-zinc-950/10 divide-x divide-zinc-900 font-medium">
                      
                      {/* Price row */}
                      <tr>
                        <td className="px-6 py-3.5 text-zinc-500 text-xs uppercase">
                          Price
                        </td>
                        {shortlist.map((car) => (
                          <td key={car.id} className="px-6 py-3.5 text-indigo-400 font-extrabold text-base">
                            ₹{car.price} Lakh
                          </td>
                        ))}
                      </tr>

                      {/* Fuel Type row */}
                      <tr>
                        <td className="px-6 py-3.5 text-zinc-500 text-xs uppercase">
                          Fuel Type
                        </td>
                        {shortlist.map((car) => (
                          <td key={car.id} className="px-6 py-3.5 text-zinc-300">
                            {car.fuelType}
                          </td>
                        ))}
                      </tr>

                      {/* Seating Capacity */}
                      <tr>
                        <td className="px-6 py-3.5 text-zinc-500 text-xs uppercase">
                          Seating Capacity
                        </td>
                        {shortlist.map((car) => (
                          <td key={car.id} className="px-6 py-3.5 text-zinc-300">
                            {car.specs.seating} passengers
                          </td>
                        ))}
                      </tr>

                      {/* Engine Power */}
                      <tr>
                        <td className="px-6 py-3.5 text-zinc-500 text-xs uppercase">
                          Horsepower
                        </td>
                        {shortlist.map((car) => (
                          <td key={car.id} className="px-6 py-3.5 text-zinc-300">
                            {car.specs.horsepower} HP
                          </td>
                        ))}
                      </tr>

                      {/* Acceleration */}
                      <tr>
                        <td className="px-6 py-3.5 text-zinc-500 text-xs uppercase">
                          0-60 MPH Speed
                        </td>
                        {shortlist.map((car) => (
                          <td key={car.id} className="px-6 py-3.5 text-zinc-300">
                            {car.specs.acceleration}
                          </td>
                        ))}
                      </tr>

                      {/* Cargo Capacity */}
                      <tr>
                        <td className="px-6 py-3.5 text-zinc-500 text-xs uppercase">
                          Cargo Volume
                        </td>
                        {shortlist.map((car) => (
                          <td key={car.id} className="px-6 py-3.5 text-zinc-300">
                            {car.specs.cargo} cu ft
                          </td>
                        ))}
                      </tr>

                      {/* Safety stars */}
                      <tr>
                        <td className="px-6 py-3.5 text-zinc-500 text-xs uppercase">
                          Safety Rating
                        </td>
                        {shortlist.map((car) => (
                          <td key={car.id} className="px-6 py-3.5 text-zinc-300">
                            <span className="flex items-center gap-1">
                              {Array.from({ length: car.specs.safety }).map((_, i) => (
                                <Star key={i} className="w-3.5 h-3.5 text-indigo-400 fill-indigo-400" />
                              ))}
                              {5 - car.specs.safety > 0 && 
                                Array.from({ length: 5 - car.specs.safety }).map((_, i) => (
                                  <Star key={i} className="w-3.5 h-3.5 text-zinc-800" />
                                ))
                              }
                            </span>
                          </td>
                        ))}
                      </tr>

                      {/* Mileage info */}
                      <tr>
                        <td className="px-6 py-3.5 text-zinc-500 text-xs uppercase">
                          Mileage/Range
                        </td>
                        {shortlist.map((car) => (
                          <td key={car.id} className="px-6 py-3.5 text-zinc-300 text-xs">
                            {car.specs.mileage}
                          </td>
                        ))}
                      </tr>

                    </tbody>
                  </table>
                </div>

                {/* Score Comparison charts */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Visual performance & comfort scores */}
                  <div className="p-6 rounded-3xl border border-zinc-900 bg-zinc-900/30 glass-panel space-y-6">
                    <h3 className="font-bold text-white text-base">Expert Scores Comparison</h3>
                    <div className="space-y-4">
                      {["performance", "comfort", "value", "tech", "safety"].map((metric) => (
                        <div key={metric} className="space-y-1.5">
                          <span className="text-xs uppercase text-zinc-500 tracking-wider font-semibold">
                            {metric}
                          </span>
                          <div className="space-y-2">
                            {shortlist.map((car) => {
                              const score = (car.scores as any)[metric];
                              return (
                                <div key={car.id} className="flex items-center gap-3">
                                  <span className="text-[10px] text-zinc-400 font-semibold w-24 truncate">
                                    {car.model}
                                  </span>
                                  <div className="flex-grow h-2 bg-zinc-900 rounded-full overflow-hidden">
                                    <div
                                      className="h-full bg-indigo-500 rounded-full"
                                      style={{ width: `${score * 10}%` }}
                                    />
                                  </div>
                                  <span className="text-xs font-bold text-zinc-300 w-6 text-right">
                                    {score}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* aggregated pros & cons */}
                  <div className="p-6 rounded-3xl border border-zinc-900 bg-zinc-900/30 glass-panel space-y-6">
                    <h3 className="font-bold text-white text-base">Key Sentiments Pros & Cons</h3>
                    <div className="space-y-6">
                      {shortlist.map((car) => (
                        <div key={car.id} className="space-y-2.5">
                          <h4 className="font-bold text-sm text-indigo-300">
                            {car.make} {car.model}
                          </h4>
                          <div className="grid grid-cols-2 gap-4 text-xs">
                            <div className="space-y-1 bg-emerald-500/5 p-2.5 rounded-xl border border-emerald-500/10">
                              <span className="text-[10px] uppercase font-bold text-emerald-400 block mb-1">
                                Pros
                              </span>
                              {car.sentiment.positives.map((pos, pIdx) => (
                                <div key={pIdx} className="flex gap-1 items-start text-zinc-400">
                                  <span className="text-emerald-500">👍</span>
                                  <span>{pos}</span>
                                </div>
                              ))}
                            </div>
                            <div className="space-y-1 bg-red-500/5 p-2.5 rounded-xl border border-red-500/10">
                              <span className="text-[10px] uppercase font-bold text-red-400 block mb-1">
                                Cons
                              </span>
                              {car.sentiment.negatives.map((neg, nIdx) => (
                                <div key={nIdx} className="flex gap-1 items-start text-zinc-400">
                                  <span className="text-red-400">👎</span>
                                  <span>{neg}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Save Shortlist Form */}
                <div className="p-6 rounded-3xl border border-zinc-900 bg-zinc-900/30 glass-panel flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="space-y-1 text-center md:text-left">
                    <h3 className="font-bold text-white text-base">Save and Share Shortlist</h3>
                    <p className="text-xs text-zinc-500">
                      {user 
                        ? "Save this shortlist to your personal account profile." 
                        : "Login to save this shortlist to your personal account profile."}
                    </p>
                  </div>
                  <form onSubmit={handleSaveShortlist} className="flex gap-2 w-full md:w-auto max-w-sm">
                    <input
                      type="text"
                      value={shortlistName}
                      onChange={(e) => setShortlistName(e.target.value)}
                      placeholder="My Dream Shortlist"
                      className="px-3.5 py-2 bg-zinc-950 border border-zinc-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl text-xs outline-none text-white flex-grow"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl text-xs font-semibold text-white accent-gradient-btn"
                    >
                      Save Shortlist
                    </button>
                  </form>
                </div>

                {/* Scoped saved shortlists container */}
                {user && userShortlists.length > 0 && (
                  <div className="p-6 rounded-3xl border border-zinc-900 bg-zinc-900/30 glass-panel space-y-4">
                    <div className="flex items-center gap-2">
                      <Bookmark className="w-5 h-5 text-indigo-400" />
                      <h3 className="font-bold text-white text-base">My Saved Shortlists</h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {userShortlists.map((sl) => (
                        <div
                          key={sl.id}
                          className="p-4 rounded-2xl border border-zinc-800 bg-zinc-950/40 hover:border-zinc-700 transition-all flex flex-col justify-between gap-3"
                        >
                          <div>
                            <h4 className="font-bold text-sm text-white truncate">{sl.name}</h4>
                            <p className="text-[10px] text-zinc-500 mt-0.5">
                              {sl.carIds.length} cars • Code: <strong className="text-indigo-400 font-semibold">{sl.id}</strong>
                            </p>
                          </div>
                          <button
                            onClick={() => loadSavedShortlist(sl)}
                            className="w-full py-2 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 hover:text-indigo-300 border border-indigo-500/20 rounded-xl text-xs font-bold transition-all text-center"
                          >
                            Load Shortlist
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            ) : (
              <div className="p-16 border border-dashed border-zinc-900 rounded-3xl text-center space-y-4">
                <Bookmark className="w-12 h-12 text-zinc-700 mx-auto" />
                <h3 className="font-bold text-white text-lg">Your shortlist is empty</h3>
                <p className="text-xs text-zinc-500 max-w-md mx-auto">
                  Add up to 4 models from the Explore Catalog or complete the Matchmaker Quiz to begin side-by-side spec sheets.
                </p>
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={() => setActiveTab("matchmaker")}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold"
                  >
                    Matchmaker Quiz
                  </button>
                  <button
                    onClick={() => setActiveTab("catalog")}
                    className="px-5 py-2.5 border border-zinc-800 text-zinc-300 hover:text-white rounded-xl text-xs font-semibold hover:bg-zinc-900"
                  >
                    Explore Catalog
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 5. AI CHAT ADVISOR VIEW */}
        {activeTab === "chat" && !user &&
          renderLockedState(
            "AI Car Advisor",
            "Have natural conversations, request model tables, and ask granular questions to our custom LLM trained on Indian car specs. Create an account to talk to the AI.",
            <Cpu className="w-10 h-10" />
          )
        }
        {activeTab === "chat" && user && (
          <div className="max-w-4xl mx-auto h-[600px] border border-zinc-900 bg-zinc-900/30 rounded-3xl overflow-hidden glass-panel flex flex-col animate-fade-in">
            
            {/* Advisor Chat Title */}
            <div className="p-5 border-b border-zinc-900 bg-zinc-900/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-600/10 rounded-xl border border-indigo-500/20">
                  <Cpu className="w-5 h-5 text-indigo-400" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">AI Car Advisor</h3>
                  <span className="text-[10px] text-zinc-500 font-semibold tracking-wider flex items-center gap-1.5 uppercase">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    Online & Ready
                  </span>
                </div>
              </div>
              <button
                onClick={() =>
                  setChatMessages([
                    {
                      role: "assistant",
                      content:
                        "Hello! I am your **DriveDecision Advisor**. I can help you search, analyze, and compare Indian market cars. Ask me things like:\n\n* **Compare Tata Nexon and Maruti Suzuki Swift**\n* **Show me SUVs under ₹15 Lakhs**\n* **What is the best family car with 7 seats?**",
                    },
                  ])
                }
                className="text-zinc-500 hover:text-zinc-300 text-xs font-semibold p-1 hover:bg-zinc-900 rounded"
              >
                Clear History
              </button>
            </div>

            {/* suggestion chips */}
            <div className="px-5 py-3 border-b border-zinc-900/50 bg-zinc-950/20 flex flex-wrap gap-2">
              {[
                "Compare Tata Nexon and Maruti Swift",
                "SUVs under ₹15 Lakhs",
                "Best family cars with 7 seats",
                "Pros & cons of Toyota Fortuner",
              ].map((queryStr) => (
                <button
                  key={queryStr}
                  onClick={() => handleChatSend(undefined, queryStr)}
                  className="px-3 py-1.5 border border-zinc-800 bg-zinc-900/40 text-[11px] font-semibold text-zinc-400 hover:text-white rounded-full hover:bg-zinc-900 transition-colors"
                >
                  {queryStr}
                </button>
              ))}
            </div>

            {/* Chat message flow */}
            <div className="flex-grow overflow-y-auto p-5 space-y-4">
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  } animate-scale-in`}
                >
                  <div
                    className={`max-w-[85%] p-4 rounded-2xl border text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-indigo-600/10 border-indigo-500/20 text-zinc-100 rounded-tr-none"
                        : "bg-zinc-900/80 border-zinc-800/80 text-zinc-200 rounded-tl-none"
                    }`}
                  >
                    {msg.role === "assistant" ? (
                      renderMarkdown(msg.content)
                    ) : (
                      <p>{msg.content}</p>
                    )}
                  </div>
                </div>
              ))}
              
              {isChatLoading && (
                <div className="flex justify-start animate-pulse">
                  <div className="max-w-[150px] p-4 rounded-2xl border bg-zinc-900/60 border-zinc-800/60 text-zinc-400 text-xs font-semibold flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                    Thinking...
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Chat Send Form */}
            <form
              onSubmit={handleChatSend}
              className="p-4 border-t border-zinc-900 bg-zinc-950 flex gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask about car specs, comparisons, budgets..."
                className="flex-grow px-4 py-2.5 bg-zinc-900 border border-zinc-800 focus:border-indigo-500 rounded-xl text-sm outline-none text-white placeholder:text-zinc-600"
              />
              <button
                type="submit"
                disabled={isChatLoading || !chatInput.trim()}
                className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

      </main>

      {/* 6. DETAILED SPEC CAR MODAL OVERLAY */}
      {selectedCar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden glass-panel max-h-[85vh] flex flex-col">
            
            {/* Close Button */}
            <button
              onClick={() => setSelectedCar(null)}
              className="absolute top-4 right-4 z-10 p-2 bg-zinc-950/85 backdrop-blur rounded-xl border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Banner/Image */}
            <div className="relative h-60 bg-zinc-950 flex-shrink-0">
              <img
                src={selectedCar.image}
                alt={`${selectedCar.make} ${selectedCar.model}`}
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-transparent to-transparent" />
              
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
                <div>
                  <span className="text-xs text-indigo-400 uppercase tracking-widest font-extrabold bg-indigo-950/80 border border-indigo-900/50 px-2 py-0.5 rounded">
                    {selectedCar.fuelType}
                  </span>
                  <h3 className="text-2xl font-black text-white mt-1.5 leading-tight">
                    {selectedCar.make} {selectedCar.model}
                  </h3>
                  <p className="text-xs text-zinc-400 font-medium">
                    {selectedCar.variant}
                  </p>
                </div>
                <p className="text-2xl font-black text-indigo-400">
                  ₹{selectedCar.price} Lakh
                </p>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-grow overflow-y-auto p-6 space-y-6">
              
              {/* Specs Grid */}
              <div className="space-y-3">
                <h4 className="font-bold text-white text-sm uppercase tracking-wider text-zinc-500">
                  Technical Specifications
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {[
                    { label: "Engine Power", value: `${selectedCar.specs.horsepower} HP` },
                    { label: "0-60 mph Time", value: selectedCar.specs.acceleration },
                    { label: "Seating", value: `${selectedCar.specs.seating} passengers` },
                    { label: "Cargo space", value: `${selectedCar.specs.cargo} cu ft` },
                    { label: "Safety Rating", value: `${selectedCar.specs.safety} / 5 Stars` },
                    { label: "Mileage/Range", value: selectedCar.specs.mileage },
                  ].map((spec, sIdx) => (
                    <div
                      key={sIdx}
                      className="p-3 bg-zinc-950/40 border border-zinc-800 rounded-xl text-xs"
                    >
                      <span className="text-zinc-500 block mb-0.5">{spec.label}</span>
                      <strong className="text-zinc-200 text-sm font-bold">{spec.value}</strong>
                    </div>
                  ))}
                </div>
              </div>

              {/* Features Tags */}
              <div className="space-y-2">
                <h4 className="font-bold text-white text-sm uppercase tracking-wider text-zinc-500">
                  Standard Features
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedCar.features.map((feat) => (
                    <span
                      key={feat}
                      className="text-xs px-3 py-1 bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-lg font-medium"
                    >
                      {feat}
                    </span>
                  ))}
                </div>
              </div>

              {/* Pros & Cons Aggregation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl space-y-2">
                  <h5 className="font-extrabold text-xs text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    👍 Pros / Positives
                  </h5>
                  <ul className="space-y-1">
                    {selectedCar.sentiment.positives.map((pos, pIdx) => (
                      <li key={pIdx} className="text-xs text-zinc-400 list-disc ml-3">
                        {pos}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="p-4 bg-red-500/5 border border-red-500/10 rounded-2xl space-y-2">
                  <h5 className="font-extrabold text-xs text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                    👎 Cons / Negatives
                  </h5>
                  <ul className="space-y-1">
                    {selectedCar.sentiment.negatives.map((neg, nIdx) => (
                      <li key={nIdx} className="text-xs text-zinc-400 list-disc ml-3">
                        {neg}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* User Reviews */}
              <div className="space-y-3">
                <h4 className="font-bold text-white text-sm uppercase tracking-wider text-zinc-500">
                  Owner Reviews
                </h4>
                <div className="space-y-3">
                  {selectedCar.reviews.map((rev, rIdx) => (
                    <div
                      key={rIdx}
                      className="p-4 bg-zinc-950/40 border border-zinc-800/80 rounded-2xl space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-white">{rev.author}</span>
                        <span className="flex items-center gap-0.5 text-indigo-400">
                          {Array.from({ length: rev.rating }).map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-current" />
                          ))}
                        </span>
                      </div>
                      <h5 className="text-xs font-extrabold text-zinc-300">
                        "{rev.title}"
                      </h5>
                      <p className="text-xs text-zinc-500 leading-relaxed">
                        {rev.content}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-zinc-900 bg-zinc-950 flex gap-3">
              <button
                onClick={() => setSelectedCar(null)}
                className="flex-1 py-2.5 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white rounded-xl text-xs font-semibold hover:bg-zinc-900 transition-colors"
              >
                Close View
              </button>
              <button
                onClick={() => {
                  toggleShortlist(selectedCar);
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                  shortlist.some((c) => c.id === selectedCar.id)
                    ? "bg-indigo-600/20 border border-indigo-500/50 text-indigo-300 hover:bg-indigo-600/30"
                    : "bg-indigo-600 hover:bg-indigo-700 text-white border-transparent"
                }`}
              >
                {shortlist.some((c) => c.id === selectedCar.id)
                  ? "Shortlisted (Remove)"
                  : "Add to Shortlist"}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-zinc-900 bg-zinc-950 mt-16 py-8 text-center text-xs text-zinc-600">
        <p>© 2026 DriveDecision Car Research Platform. Built in 2 hours with Next.js, Tailwind v4 and TypeScript.</p>
        <p className="mt-1 text-zinc-700">All data compiled from realistic vehicle specs and consumer safety databases.</p>
      </footer>

      {/* Authentication Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={(userData) => {
          setUser(userData);
          setShortlistSuccess(`Welcome back, ${userData.name}!`);
          // Fetch user's saved lists
          fetchUserShortlists();
        }}
      />

    </div>
  );
}
