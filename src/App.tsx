/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, AnimatePresence } from "motion/react";
import { Star, PawPrint, ArrowRight, Plus, Heart, Lock, Shield, X, Settings, Globe, Rocket, Compass, Zap, Coffee, Music, Trash2, RefreshCw, MessageSquare, Send, User, Leaf, BookOpen } from "lucide-react";

const ICON_MAP: Record<string, React.ElementType> = {
  Star,
  PawPrint,
  Globe,
  Rocket,
  Compass,
  Zap,
  Coffee,
  Music,
  Leaf,
  BookOpen
};

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1464802686167-b939a67e06a1?auto=format&fit=crop&q=80&w=1200", // Deep Space
  "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&q=80&w=1200", // Cyberpunk
  "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=1200", // Tech Circuit
  "https://images.unsplash.com/photo-1503387762-592dea58ef23?auto=format&fit=crop&q=80&w=1200", // Minimal Arch
  "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&q=80&w=1200", // Nebula
  "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&q=80&w=1200", // Space Station
  "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&q=80&w=1200", // Sci-fi Portal
  "https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&q=80&w=1200", // Abstract Dark
  "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1200"  // Flowing Abstract
];
import { db, auth } from "./lib/firebase";
import { 
  doc, 
  onSnapshot, 
  runTransaction, 
  getDocFromServer,
  getDocs,
  getDoc,
  updateDoc,
  increment,
  collection,
  setDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
  addDoc,
  limit
} from "firebase/firestore";
import { signInAnonymously, onAuthStateChanged } from "firebase/auth";

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

interface PortalCardProps {
  id: string;
  title: string;
  url: string;
  description: string;
  icon: React.ElementType;
  image: string;
  accentClass: string;
  category: string;
  likes: number;
  onLike: (e: React.MouseEvent) => void;
  onDelete?: (e: React.MouseEvent) => void;
  isDevMode?: boolean;
}

const PortalCard: React.FC<PortalCardProps> = ({ id, title, url, description, icon: Icon, image, accentClass, category, likes, onLike, onDelete, isDevMode }) => {
  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="relative aspect-square group overflow-hidden flex flex-col justify-end p-8 border border-white/10 hover:border-white/30 transition-all duration-700 rounded-[2rem] md:rounded-[2.5rem] bg-transparent"
      whileHover={{ 
        y: -12, 
        transition: { duration: 0.4, ease: [0.23, 1, 0.32, 1] }
      }}
    >
      {/* Background Image & Effects */}
      <div className="absolute inset-0 z-0">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover brightness-[0.7] group-hover:brightness-100 transition-all duration-1000 scale-110 group-hover:scale-100"
          referrerPolicy="no-referrer"
        />
        {/* Glow effect based on accentClass */}
        <div className={`absolute inset-0 ${accentClass} opacity-10 group-hover:opacity-20 transition-opacity duration-700 mix-blend-overlay`} />
        
        {/* Subtle Vignette for Readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-start w-full">
        <div className="flex justify-between items-start w-full mb-6">
          <div className="flex flex-col gap-3">
            <motion.div 
              className={`w-14 h-14 rounded-2xl border border-white/40 flex items-center justify-center backdrop-blur-2xl group-hover:border-white transition-all duration-500 shadow-2xl`}
            >
              <Icon className="w-7 h-7 text-white group-hover:scale-110 transition-transform" />
            </motion.div>
            <div className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/10 w-fit">
              <span className="text-[10px] font-black uppercase tracking-widest text-white/60">{category}</span>
            </div>
          </div>

          <motion.div
            className="flex flex-col items-center gap-4 pointer-events-auto"
          >
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={onLike}
              className="flex flex-col items-center gap-1 group/like"
            >
              <div className="p-3 rounded-full bg-white/10 backdrop-blur-md border border-white/10 group-hover/like:bg-red-500 group-hover/like:border-red-400 transition-all duration-300">
                <Heart className={`w-4 h-4 transition-colors ${likes > 0 ? 'fill-red-500 text-red-500' : 'text-white'}`} />
              </div>
              <span className="text-[10px] font-black font-mono text-white/40 group-hover/like:text-white transition-colors">{likes}</span>
            </motion.button>

            {isDevMode && onDelete && (
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={onDelete}
                className="p-3 rounded-full bg-white/10 backdrop-blur-md border border-white/10 hover:bg-red-600 hover:border-red-500 transition-all duration-300 text-white/40 hover:text-white"
                title="删除门户"
              >
                <Trash2 className="w-4 h-4" />
              </motion.button>
            )}
          </motion.div>
        </div>
        
        <h2 className="text-3xl md:text-4xl font-serif italic tracking-tight mb-3 leading-tight text-white drop-shadow-[0_2px_15px_rgba(0,0,0,0.8)] group-hover:text-cyan-300 transition-colors duration-500">
          {title}
        </h2>
        
        <p className="text-xs md:text-sm text-white/70 font-light leading-relaxed mb-8 line-clamp-3 drop-shadow-md group-hover:text-white transition-colors duration-500">
          {description}
        </p>

        <div className="inline-flex items-center gap-3 text-[10px] uppercase tracking-[0.3em] font-black text-white px-8 py-3.5 rounded-full bg-white/5 border border-white/20 group-hover:bg-cyan-500 group-hover:border-cyan-400 group-hover:text-white group-hover:shadow-[0_0_30px_rgba(6,182,212,0.4)] transition-all duration-500 backdrop-blur-md">
          INITIALIZE_TRANSIT <ArrowRight className="w-3 h-3 group-hover:translate-x-1.5 transition-transform duration-500" />
        </div>
      </div>

      {/* Decorative ID */}
      <div className="absolute top-6 right-6 font-mono text-[8px] text-white/5 tracking-[0.3em] uppercase group-hover:text-white/20 transition-colors">
        ID_{id.toUpperCase()}
      </div>
    </motion.a>
  );
};

export default function App() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 150 };
  const lightX = useSpring(mouseX, springConfig);
  const lightY = useSpring(mouseY, springConfig);

  const [likeCounts, setLikeCounts] = useState<Record<string, number>>({});
  const [isAuthReady, setIsAuthReady] = useState(false);
  
  // Developer Mode States
  const [devModeClicks, setDevModeClicks] = useState(0);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [password, setPassword] = useState("");
  const [isDevMode, setIsDevMode] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("全部");
  const categories = ["全部", "游戏类", "测试类", "教学类"];
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPortal, setNewPortal] = useState({
    title: "",
    url: "",
    description: "",
    iconName: "Globe",
    image: FALLBACK_IMAGES[Math.floor(Math.random() * FALLBACK_IMAGES.length)],
    accentClass: "bg-cyan-600",
    category: "游戏类"
  });

  const [portals, setPortals] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [messageLikes, setMessageLikes] = useState<Record<string, number>>({});
  const [modalConfig, setModalConfig] = useState<{
    show: boolean;
    title: string;
    message: string;
    type: "alert" | "confirm";
    onConfirm?: () => void;
  }>({
    show: false,
    title: "",
    message: "",
    type: "alert"
  });

  const showAppAlert = (title: string, message: string) => {
    setModalConfig({ show: true, title, message, type: "alert" });
  };

  const showAppConfirm = (title: string, message: string, onConfirm: () => void) => {
    setModalConfig({ show: true, title, message, type: "confirm", onConfirm });
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        try {
          await signInAnonymously(auth);
        } catch (error: any) {
          if (error.code === 'auth/admin-restricted-operation') {
            console.warn("Anonymous authentication is not enabled in Firebase Console. Using public access features only.");
          } else {
            console.error("Auth error:", error);
          }
        }
      }
      setIsAuthReady(true);
    });

    return () => unsubAuth();
  }, []);

  // Initial Seed Data
  const INITIAL_SEED = [
    {
      id: "starwar",
      title: "星际战争",
      url: "https://starwar.wallfacer.top",
      description: "探索银河系深度冲突与文明演进。深入星系系统、宏大舰船以及原力的传承。",
      iconName: "Star",
      image: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&q=80&w=1200",
      accentClass: "bg-blue-600",
      category: "游戏类"
    },
    {
      id: "animal",
      title: "生物图鉴",
      url: "https://animal.wallfacer.top",
      description: "致力于生命原始优雅的沉浸式圣地。见证地球生物圈最纯粹的自然之美。",
      iconName: "PawPrint",
      image: "https://images.unsplash.com/photo-1546182990-dffeafbe841d?auto=format&fit=crop&q=80&w=1200",
      accentClass: "bg-orange-600",
      category: "测试类"
    },
    {
      id: "geometry",
      title: "几何结构",
      url: "https://geometry.wallfacer.top",
      description: "探索数学与逻辑的纯粹之美。在抽象形体中寻找宇宙的终极真理。",
      iconName: "Compass",
      image: "https://images.unsplash.com/photo-1509228468518-180dd482180c?auto=format&fit=crop&q=80&w=1200",
      accentClass: "bg-emerald-600",
      category: "教学类"
    },
    {
      id: "color",
      title: "色彩实验室",
      url: "https://color.wallfacer.top",
      description: "视觉光谱的无限实验场。研究色彩理论与人类感知的微妙交界。",
      iconName: "Zap",
      image: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=1200",
      accentClass: "bg-purple-600",
      category: "测试类"
    },
    {
      id: "planetdefense",
      title: "行星防御",
      url: "https://planetdefense.wallfacer.top",
      description: "守护文明，抵御深空威胁。人类最后的防线，由你来掌控。",
      iconName: "Rocket",
      image: "https://images.unsplash.com/photo-1517976487492-5750f3195933?auto=format&fit=crop&q=80&w=1200",
      accentClass: "bg-red-600",
      category: "游戏类"
    },
    {
      id: "eightpoints",
      title: "疯狂八点",
      url: "https://eightpoints.wallfacer.top",
      description: "挑战极限的节奏与反应。在极简的交互中体验心流的碰撞。",
      iconName: "Star",
      image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=1200",
      accentClass: "bg-cyan-600",
      category: "游戏类"
    },
    {
      id: "caoyaoji",
      title: "草药记",
      url: "https://caoyaoji.wallfacer.top",
      description: "探索本草纲目与中医本草学智慧。系统学习中药性味归经、方剂配伍与传统阴阳五行理法。",
      iconName: "Leaf",
      image: "https://images.unsplash.com/photo-1514733670139-4d87a1941d55?auto=format&fit=crop&q=80&w=1200",
      accentClass: "bg-emerald-600",
      category: "教学类"
    }
  ];

  useEffect(() => {
    if (!isAuthReady) return;

    // Listen to likes
    const unsubLikes = onSnapshot(collection(db, "portal_likes"), (snapshot) => {
      const counts: Record<string, number> = {};
      snapshot.forEach((doc) => {
        counts[doc.id] = doc.data().count || 0;
      });
      setLikeCounts(counts);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, "portal_likes");
    });

    const unsubMessageLikes = onSnapshot(collection(db, "message_likes"), (snapshot) => {
      const counts: Record<string, number> = {};
      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data && typeof data.count === 'number') {
          counts[doc.id] = data.count;
        }
      });
      setMessageLikes(counts);
    }, (error) => {
      // Log the specific error for debugging
      console.warn("Message likes listener failed, probably permissions not yet active:", error.message);
      // Suppress UI-breaking error for now as it's a non-critical feature
      // handleFirestoreError(error, OperationType.GET, "message_likes");
    });

    // Seed logic + dynamic portal listener
    const q = query(collection(db, "portals"), orderBy("createdAt", "desc"));
    const unsubPortals = onSnapshot(q, async (snapshot) => {
      const portalList = snapshot.docs.map(doc => {
        const data = doc.data() as any;
        let category = data.category;
        if (!category) {
          if (["starwar", "planetdefense", "eightpoints"].includes(doc.id)) category = "游戏类";
          else if (["animal", "color"].includes(doc.id)) category = "测试类";
          else if (["geometry"].includes(doc.id)) category = "教学类";
          else category = "游戏类";
        }
        return {
          id: doc.id,
          ...data,
          category,
          icon: ICON_MAP[data.iconName] || Globe
        };
      }) as any[];

      if (snapshot.empty) {
        // Fallback to INITIAL_SEED so UI is never blank
        const formattedSeed = INITIAL_SEED.map(item => ({
          ...item,
          icon: ICON_MAP[item.iconName] || Globe
        }));
        setPortals(formattedSeed);
        
        console.log("Portals collection is empty, re-seeding default portals to Firestore...");
        try {
          for (const item of INITIAL_SEED) {
            await setDoc(doc(db, "portals", item.id), {
              ...item,
              createdAt: serverTimestamp()
            });
          }
          const metadataRef = doc(db, "site_metadata", "init_status");
          await setDoc(metadataRef, { seeded: true, timestamp: serverTimestamp() });
        } catch (e) {
          console.error("Auto-seed portals failed", e);
        }
      } else {
        setPortals(portalList);
        // Auto-seed missing initial items or update seed items with fallback images
        const existingDocsMap = new Map(snapshot.docs.map(d => [d.id, d.data()]));
        for (const item of INITIAL_SEED) {
          const docData = existingDocsMap.get(item.id);
          if (!docData) {
            setDoc(doc(db, "portals", item.id), {
              ...item,
              createdAt: serverTimestamp()
            }).catch(e => console.error("Auto-seed missing item failed", e));
          } else if (!docData.image) {
            setDoc(doc(db, "portals", item.id), {
              ...docData,
              image: item.image
            }, { merge: true }).catch(e => console.error("Update seed image failed", e));
          }
        }
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, "portals");
    });

    const messagesCollection = collection(db, "messages");
    const messagesQuery = query(messagesCollection, orderBy("createdAt", "desc"), limit(30));
    const unsubMessages = onSnapshot(messagesQuery, async (snapshot) => {
      if (snapshot.empty) {
        console.log("Messages collection is empty, seeding initial messages...");
        const defaultMsgs = [
          {
            content: "欢迎来到 Alex 的 Wallfacer 门户枢纽。在这里探索各个平行宇宙与微观实验项目。",
            author: "Alex. Wallfacer",
          },
          {
            content: "留言墙同步开启，欢迎留下你的思考与破壁宣言。",
            author: "系统AI",
          }
        ];
        try {
          for (const msg of defaultMsgs) {
            await addDoc(collection(db, "messages"), {
              ...msg,
              createdAt: serverTimestamp()
            });
          }
        } catch (e) {
          console.error("Auto-seed messages failed", e);
        }
      } else {
        const msgs = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setMessages(msgs);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, "messages");
    });

    return () => {
      unsubLikes();
      unsubMessageLikes();
      unsubPortals();
      unsubMessages();
    };
  }, [isAuthReady]);

  const handlePostMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = newMessage.trim();
    if (!content) return;

    try {
      await addDoc(collection(db, "messages"), {
        content: content,
        author: "匿名破壁者",
        createdAt: serverTimestamp()
      });
      setNewMessage("");
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, "messages");
    }
  };

  const handleLikeMessage = async (e: React.MouseEvent, messageId: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Use messageId directly as we are tracking counts per message
    const likeRef = doc(db, "message_likes", messageId);
    
    try {
      // First try to see if it exists
      const docSnap = await getDoc(likeRef);
      
      if (docSnap.exists()) {
        // Increment existing count
        await updateDoc(likeRef, {
          count: increment(1)
        });
      } else {
        // Create first count
        await setDoc(likeRef, {
          count: 1
        });
      }
    } catch (error) {
      // Catch ANY firing permission errors during the whole process
      handleFirestoreError(error, OperationType.WRITE, `message_likes/${messageId}`);
    }
  };

  const handleDevNameClick = () => {
    setDevModeClicks(prev => {
      const next = prev + 1;
      if (next >= 5) {
        setShowPasswordModal(true);
        return 0;
      }
      return next;
    });
  };

  const handlePasswordSubmit = (e?: React.SyntheticEvent) => {
    e?.preventDefault();
    if (password === "wallbreaker1201.top") {
      setIsDevMode(true);
      setShowPasswordModal(false);
      setPassword("");
    } else {
      showAppAlert("验证失败", "访问密码不正确，请重新输入。");
      setPassword("");
    }
  };

  const handleDeleteAllPortals = async () => {
    if (!isDevMode) {
      showAppAlert("权限限制", "请先进入开发者模式（点击上方 Alex 名字 5 次）。");
      return;
    }
    
    showAppConfirm(
      "彻底清空数据库", 
      "警告：这将永久删除所有官方门户和你自己添加的项目。此操作无法撤销，确定要继续吗？",
      async () => {
        try {
          console.log("Starting total database wipe...");
          const snapshot = await getDocs(collection(db, "portals"));
          
          if (snapshot.empty) {
            showAppAlert("提示", "数据库已经是空的。");
            return;
          }

          const total = snapshot.docs.length;
          const deletePromises = snapshot.docs.flatMap(portalDoc => [
            deleteDoc(doc(db, "portals", portalDoc.id)),
            deleteDoc(doc(db, "portal_likes", portalDoc.id))
          ]);

          await Promise.all(deletePromises);
          
          const metadataRef = doc(db, "site_metadata", "init_status");
          await setDoc(metadataRef, { seeded: true, wipedAt: serverTimestamp() });

          showAppAlert("操作成功", `已彻底清除 ${total} 个门户及其关联数据。`);
        } catch (error) {
          console.error("TOTAL WIPE FAILED:", error);
          showAppAlert("清空失败", "操作未能完成，请检查控制台或网络连接。");
          if (error instanceof Error) {
            handleFirestoreError(error, OperationType.DELETE, "portals");
          }
        }
      }
    );
  };

  const handleRestoreDefaults = async () => {
    if (!isDevMode) {
      showAppAlert("权限限制", "请先进入开发者模式。");
      return;
    }

    showAppConfirm(
      "同步默认门户",
      "确定要恢复默认门户吗？这会将缺少的官方门户重新同步到数据库中。",
      async () => {
        try {
          console.log("Restoring default portals...");
          for (const item of INITIAL_SEED) {
            await setDoc(doc(db, "portals", item.id), {
              ...item,
              createdAt: serverTimestamp()
            }, { merge: true });
          }
          const metadataRef = doc(db, "site_metadata", "init_status");
          await setDoc(metadataRef, { seeded: true, timestamp: serverTimestamp() });
          showAppAlert("同步完成", "官方门户已成功同步。");
        } catch (error) {
          console.error("Restore failed:", error);
          showAppAlert("同步失败", "操作异常，请查看控制台。");
        }
      }
    );
  };

  const handleAddPortal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDevMode) {
      alert("请先进入开发者模式");
      return;
    }
    if (!newPortal.title || !newPortal.url) return;

    const portalId = newPortal.title.toLowerCase().replace(/\s+/g, '-');
    const portalRef = doc(db, "portals", portalId);

    const finalImage = newPortal.image.trim() || FALLBACK_IMAGES[Math.floor(Math.random() * FALLBACK_IMAGES.length)];

    try {
      await setDoc(portalRef, {
        ...newPortal,
        image: finalImage,
        id: portalId,
        createdAt: serverTimestamp()
      });
      setShowAddModal(false);
      setNewPortal({
        title: "",
        url: "",
        description: "",
        iconName: "Globe",
        image: FALLBACK_IMAGES[Math.floor(Math.random() * FALLBACK_IMAGES.length)],
        accentClass: "bg-cyan-600",
        category: "游戏类"
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `portals/${portalId}`);
    }
  };

  const handleDeletePortal = async (e: React.MouseEvent, portalId: string) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isDevMode) return;
    
    showAppConfirm(
      "删除门户",
      `确定要永久删除门户 "${portalId}" 吗？此操作无法恢复。`,
      async () => {
        try {
          console.log(`Deleting doc portals/${portalId}`);
          await deleteDoc(doc(db, "portals", portalId));
          await deleteDoc(doc(db, "portal_likes", portalId));
          console.log("Delete successful");
        } catch (error) {
          console.error("Delete failed:", error);
          showAppAlert("删除失败", "无法删除该门户，请查看控制台。");
          handleFirestoreError(error, OperationType.DELETE, `portals/${portalId}`);
        }
      }
    );
  };

  const handleLike = async (e: React.MouseEvent, portalId: string) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthReady) return;

    const portalRef = doc(db, "portal_likes", portalId);

    try {
      await runTransaction(db, async (transaction) => {
        const portalDoc = await transaction.get(portalRef);
        if (!portalDoc.exists()) {
          transaction.set(portalRef, { count: 1 });
        } else {
          const newCount = (portalDoc.data().count || 0) + 1;
          transaction.update(portalRef, { count: newCount });
        }
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `portal_likes/${portalId}`);
    }
  };

  return (
    <div className="min-h-screen w-full relative selection:bg-white selection:text-black py-24 md:py-32 px-6 md:px-12 text-white overflow-x-hidden">
      
      {/* Dynamic Starfield Layer - Sharper for depth */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-30">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay opacity-30" />
        {[...Array(40)].map((_, i) => (
          <div 
            key={i}
            className="absolute rounded-full bg-white animate-pulse"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              width: "1px",
              height: "1px",
              animationDelay: `${Math.random() * 5}s`,
              boxShadow: "0 0 8px white"
            }}
          />
        ))}
      </div>

      {/* Interactive Global Background Light - Subtle deep glow */}
      <motion.div 
        className="fixed inset-0 z-10 pointer-events-none opacity-30 mix-blend-screen"
        style={{
          background: `radial-gradient(1200px circle at ${lightX}px ${lightY}px, rgba(30, 58, 138, 0.4), transparent 70%)`
        }}
      />

      {/* Tech Overlays */}
      <div className="fixed inset-0 z-0 bg-grid-white opacity-[0.1] pointer-events-none" />
      <div className="scanline pointer-events-none" />

      {/* Hero Branding - Alex at the Top */}
      <div className="max-w-7xl mx-auto mb-20 md:mb-32 relative z-20 px-6">
        <div className="flex flex-col lg:flex-row justify-start items-start gap-12 lg:gap-20">
          <div className="flex-1 min-w-0">
            <motion.div
              initial={{ opacity: 0, y: -30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.5, ease: [0.23, 1, 0.32, 1] }}
            >
              <motion.div 
                className="flex flex-col items-start justify-start cursor-pointer group"
                onClick={handleDevNameClick}
              >
                <div className="flex items-center justify-start gap-4 mb-6">
                  <span className="h-[1px] w-12 bg-cyan-500/30" />
                  <span className="text-[10px] md:text-xs tracking-[1.5em] font-black uppercase text-cyan-400/60">
                    总架构师
                  </span>
                </div>
                
                <h1 className="text-[16vw] md:text-[10vw] font-serif italic tracking-tighter leading-none mb-6">
                  <span className="bg-clip-text text-transparent bg-linear-to-b from-white via-white to-blue-400 drop-shadow-[0_0_40px_rgba(255,255,255,0.4)] transition-all group-hover:drop-shadow-[0_0_60px_rgba(255,255,255,0.6)]">
                    Alex.
                  </span>
                </h1>
              </motion.div>

              <div className="max-w-2xl space-y-6">
                <h2 className="text-2xl md:text-3xl font-serif italic text-white/10 tracking-[0.2em] uppercase">
                  Wallfacer.
                </h2>
                <div className="space-y-4">
                  <p className="text-xl md:text-2xl font-serif italic text-white/80 leading-tight">
                    “宇宙浩瀚，而墙壑深邃。”
                  </p>
                  <div className="flex items-center gap-4">
                    <span className="h-[1px] w-8 bg-cyan-500/20" />
                    <p className="text-lg md:text-xl font-serif italic text-cyan-400/60 tracking-wider">
                      “广阔天地，大有作为。”
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Message Board */}
          <div className="w-full lg:w-[580px] xl:w-[640px] shrink-0 lg:pt-10">
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5, duration: 1 }}
              className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 backdrop-blur-xl flex flex-col h-[450px] lg:h-[500px] shadow-2xl shadow-black/50 transition-all duration-700"
            >
              <h3 className="text-sm font-black tracking-widest uppercase text-white/40 mb-6 flex items-center gap-3">
                <MessageSquare className="w-5 h-5 text-cyan-400/60" />
                留言墙 / Message Wall
              </h3>
              <div className="flex-1 overflow-y-auto space-y-5 mb-6 pr-2 custom-scrollbar">
                {messages.map((msg, i) => (
                  <div key={msg.id || i} className="group border-l-2 border-white/5 pl-5 py-2 hover:border-cyan-500/30 transition-all duration-300">
                    <p className="text-white/80 text-base md:text-lg leading-relaxed mb-2 selection:bg-cyan-500/30">{msg.content}</p>
                    <div className="flex items-center gap-3 opacity-40 group-hover:opacity-100 transition-opacity">
                      <div className="flex items-center gap-2">
                        <div className="w-1 h-1 rounded-full bg-cyan-400" />
                        <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-[0.2em]">{msg.author}</span>
                      </div>
                      <span className="text-[10px] text-white/30 font-mono tracking-tighter">
                        {msg.createdAt?.toDate ? (() => {
                          const d = new Date(msg.createdAt.toDate());
                          return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
                        })() : '...'}
                      </span>
                      <button 
                        onClick={(e) => handleLikeMessage(e, msg.id)}
                        className="ml-auto flex items-center gap-1 group/like hover:text-red-400 transition-colors"
                      >
                        <Heart className={`w-3 h-3 ${messageLikes[msg.id] ? 'fill-red-500 text-red-500' : 'text-white/20'}`} />
                        <span className="text-[10px] text-white/20 font-bold">{messageLikes[msg.id] || 0}</span>
                      </button>
                    </div>
                  </div>
                ))}
                {messages.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-center opacity-20 py-10 scale-110">
                    <MessageSquare className="w-12 h-12 mb-4 text-white/20" />
                    <p className="text-sm italic font-serif">深空寂静，静待破壁者的回响...</p>
                  </div>
                )}
              </div>
              <form onSubmit={handlePostMessage} className="mt-auto">
                <div className="flex gap-3">
                  <input 
                    type="text"
                    placeholder="输入留言，与墙外的文明对话..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    maxLength={500}
                    className="flex-1 bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-4 text-sm md:text-base text-white placeholder:text-white/10 focus:outline-none focus:border-cyan-500/40 focus:bg-white/[0.05] transition-all duration-500"
                  />
                  <button 
                    type="submit"
                    disabled={!newMessage.trim()}
                    className="bg-cyan-600/10 hover:bg-cyan-500 border border-cyan-500/20 hover:border-cyan-400 text-cyan-400 hover:text-white rounded-2xl px-8 py-4 text-xs font-black uppercase tracking-[0.2em] transition-all duration-500 disabled:opacity-10 disabled:grayscale disabled:cursor-not-allowed group flex items-center justify-center"
                  >
                    <Send className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto flex flex-col items-start gap-12 relative z-20 mb-32 px-6">
        {/* Admin Actions */}
        {isDevMode && (
          <div className="w-full flex flex-wrap justify-start gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-8 py-4 rounded-full bg-white text-black font-bold text-sm tracking-widest hover:bg-cyan-400 hover:text-black transition-all shadow-[0_0_30px_rgba(255,255,255,0.2)]"
            >
              <Plus className="w-4 h-4" />
              添加新门户
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleRestoreDefaults}
              className="flex items-center gap-2 px-8 py-4 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white font-bold text-sm tracking-widest hover:bg-white/20 transition-all"
            >
              <RefreshCw className="w-4 h-4" />
              同步默认门户
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleDeleteAllPortals}
              className="flex items-center gap-2 px-8 py-4 rounded-full bg-red-500/10 backdrop-blur-md border border-red-500/20 text-red-400 font-bold text-sm tracking-widest hover:bg-red-500/20 transition-all"
            >
              <Trash2 className="w-4 h-4" />
              清空所有门户
            </motion.button>
          </div>
        )}

        {/* Category Filter */}
        <div className="w-full flex items-center gap-3 overflow-x-auto pb-4 custom-scrollbar lg:pb-0">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 shrink-0">
            <Settings className="w-3 h-3 text-cyan-400/60" />
            <span className="text-[10px] font-black uppercase tracking-widest text-white/40">筛选分类</span>
          </div>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-6 py-2 rounded-full text-xs font-bold tracking-widest transition-all ${selectedCategory === cat ? 'bg-cyan-500 text-white shadow-[0_0_20px_rgba(6,182,212,0.3)]' : 'bg-white/5 text-white/40 hover:bg-white/10 hover:text-white'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 relative z-20">
        {portals.filter(p => selectedCategory === "全部" || p.category === selectedCategory).length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="col-span-full py-32 flex flex-col items-center justify-center border border-white/5 bg-white/[0.02] rounded-3xl backdrop-blur-xl text-center"
          >
            <div className="w-20 h-20 rounded-full bg-cyan-500/5 flex items-center justify-center mb-6 border border-cyan-500/10">
              <Rocket className="w-10 h-10 text-cyan-400/20" />
            </div>
            <h4 className="text-xl font-serif italic text-white/40 mb-2">"{selectedCategory}" 分类脉冲全无...</h4>
            <p className="text-sm text-white/20">期待开发者部署更多星际门户</p>
          </motion.div>
        ) : (
          portals.filter(p => selectedCategory === "全部" || p.category === selectedCategory).map((portal, idx) => {
            const uniqueKey = `portal-${portal.id}-${idx}-${portal.createdAt?.seconds || ''}-${portal.title}`;
            return (
              <motion.div
                key={uniqueKey}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ 
                  duration: 0.8, 
                  delay: (idx % 3) * 0.1, 
                  ease: [0.23, 1, 0.32, 1] 
                }}
              >
                <PortalCard 
                  id={portal.id}
                  title={portal.title}
                  url={portal.url}
                  description={portal.description}
                  icon={ICON_MAP[portal.iconName] || Globe}
                  image={portal.image}
                  accentClass={portal.accentClass}
                  category={portal.category}
                  likes={likeCounts[portal.id] || 0}
                  onLike={(e) => handleLike(e, portal.id)}
                  isDevMode={isDevMode}
                  onDelete={(e) => handleDeletePortal(e, portal.id)}
                />
              </motion.div>
            );
          })
        )}
        
        {/* Placeholder for future growth - Only visible to admins */}
        {isDevMode && (
          <motion.div 
            onClick={() => setShowAddModal(true)}
            whileHover={{ 
              scale: 1.02,
              y: -5,
              boxShadow: "0 0 30px rgba(255, 255, 255, 0.05)"
            }}
            className="aspect-square rounded-2xl md:rounded-3xl border border-white/[0.05] bg-white/[0.01] flex flex-col items-center justify-center p-8 text-center group cursor-pointer hover:bg-white/[0.03] hover:border-white/20 transition-all duration-500 backdrop-blur-md"
          >
            <div className="w-12 h-12 rounded-full border border-dashed border-white/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Plus className="w-5 h-5 text-white/20 group-hover:text-white/40" />
            </div>
            <p className="text-[10px] uppercase tracking-[0.4em] font-bold text-white/10 group-hover:text-white/30">
              添加新门户
            </p>
          </motion.div>
        )}
      </div>
    </div>

      {/* Navigation & Status overlays */}
      <div className="fixed top-0 left-0 right-0 p-8 md:p-12 flex justify-between items-center z-30 mix-blend-difference pointer-events-none">
        <div className="flex flex-col gap-1 items-start">
          <span className="text-[8px] tracking-[0.4em] font-black uppercase text-white/20">系统状态</span>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
            <span className="text-[10px] tracking-widest font-mono text-white/60">活跃脉冲</span>
          </div>
        </div>
        <div className="flex flex-col gap-1 items-end">
          <span className="text-[8px] tracking-[0.4em] font-black uppercase text-white/20">空间坐标</span>
          <span className="text-[10px] tracking-widest font-mono text-white/60">SOL_TERRA_EXT-02</span>
        </div>
      </div>

      {/* Dev Mode Indicator */}
      {isDevMode && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fixed bottom-10 right-10 z-50 flex items-center gap-3 bg-cyan-500/10 backdrop-blur-xl border border-cyan-500/30 px-4 py-2 rounded-full text-cyan-400"
        >
          <Shield className="w-4 h-4" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">开发者模式已开启</span>
          <button onClick={() => setIsDevMode(false)} className="hover:text-white transition-colors pointer-events-auto">
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}

      {/* Modals */}
      <AnimatePresence mode="wait">
        {modalConfig.show && (
          <motion.div 
            key="app-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-xl p-6 pointer-events-auto"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              className="w-full max-w-sm bg-[#0f172a] border border-white/10 rounded-3xl p-8 relative shadow-[0_0_50px_rgba(0,0,0,0.5)]"
            >
              <div className="flex flex-col items-center text-center">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 border ${modalConfig.type === 'confirm' ? 'bg-red-500/10 border-red-500/20' : 'bg-cyan-500/10 border-cyan-500/20'}`}>
                  {modalConfig.type === 'confirm' ? <Trash2 className="w-8 h-8 text-red-400" /> : <Shield className="w-8 h-8 text-cyan-400" />}
                </div>
                <h3 className="text-xl font-serif italic text-white mb-3">{modalConfig.title}</h3>
                <p className="text-sm text-white/50 leading-relaxed mb-8">{modalConfig.message}</p>
              </div>
              
              <div className="flex gap-3">
                {modalConfig.type === 'confirm' ? (
                  <>
                    <button 
                      onClick={() => setModalConfig({ ...modalConfig, show: false })}
                      className="flex-1 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold text-sm transition-all"
                    >
                      取消
                    </button>
                    <button 
                      onClick={() => {
                        modalConfig.onConfirm?.();
                        setModalConfig({ ...modalConfig, show: false });
                      }}
                      className="flex-1 px-4 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm transition-all shadow-lg shadow-red-500/20"
                    >
                      确定删除
                    </button>
                  </>
                ) : (
                  <button 
                    onClick={() => setModalConfig({ ...modalConfig, show: false })}
                    className="w-full px-4 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-sm transition-all shadow-lg shadow-cyan-500/20"
                  >
                    知道了
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}

        {showPasswordModal && (
          <motion.div 
            key="password-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-6 pointer-events-auto"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              className="w-full max-w-md bg-[#050505] border border-white/10 rounded-[2.5rem] p-10 relative overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)]"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-transparent pointer-events-none" />
              <div className="absolute top-0 right-0 p-4">
                <button onClick={() => setShowPasswordModal(false)}><X className="w-5 h-5 text-white/40 hover:text-white" /></button>
              </div>
              <div className="mb-6 flex flex-col items-center">
                <div 
                  onClick={handlePasswordSubmit}
                  className="w-16 h-16 rounded-2xl bg-cyan-500/10 flex items-center justify-center mb-4 border border-cyan-500/20 cursor-pointer hover:bg-cyan-500/20 transition-all"
                >
                  <Lock className="w-8 h-8 text-cyan-400" />
                </div>
                <h3 className="text-2xl font-serif italic text-white mb-2">开启开发者访问</h3>
                <p className="text-sm text-white/40 text-center">未经授权的尝试将被记录。</p>
              </div>
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <input 
                  autoFocus
                  type="password" 
                  placeholder="输入验证码"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500/50 transition-colors"
                />
                <button 
                  type="button" 
                  onClick={() => showAppAlert("验证失败", "访问令牌同步异常 (Error: 0x8004100E)。请检查物理层连接。")}
                  className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-cyan-500/20 cursor-pointer"
                >
                  验证身份
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}

        {showAddModal && (
          <motion.div 
            key="add-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-6 overflow-y-auto pointer-events-auto"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              className="w-full max-w-lg bg-[#050505] border border-white/10 rounded-[3rem] p-10 my-8 relative overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)]"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-transparent pointer-events-none" />
              <div className="relative z-10">
                <div className="flex justify-between items-center mb-10">
                <h3 className="text-2xl font-serif italic text-white flex items-center gap-3">
                  <Settings className="w-6 h-6 text-cyan-400" /> 添加新门户
                </h3>
                <button onClick={() => setShowAddModal(false)}><X className="w-6 h-6 text-white/40 hover:text-white" /></button>
              </div>
              <form onSubmit={handleAddPortal} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-white/30 ml-2">门户名称</label>
                    <input 
                      type="text" 
                      placeholder="例如：Nexus"
                      required
                      value={newPortal.title}
                      onChange={(e) => setNewPortal({...newPortal, title: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-white/30 ml-2">链接地址</label>
                    <input 
                      type="url" 
                      placeholder="https://..."
                      required
                      value={newPortal.url}
                      onChange={(e) => setNewPortal({...newPortal, url: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500/50"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-white/30 ml-2">描述</label>
                  <textarea 
                    placeholder="描述该门户的核心使命..."
                    required
                    value={newPortal.description}
                    onChange={(e) => setNewPortal({...newPortal, description: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500/50 h-24 resize-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-white/30 ml-2 flex justify-between">
                    <span>背景图地址</span>
                    <button 
                      type="button"
                      onClick={() => setNewPortal({...newPortal, image: FALLBACK_IMAGES[Math.floor(Math.random() * FALLBACK_IMAGES.length)]})}
                      className="text-cyan-400 hover:text-cyan-300 transition-colors"
                    >
                      随机切换
                    </button>
                  </label>
                  <input 
                    type="url" 
                    placeholder="留空将自动生成星际配图"
                    value={newPortal.image}
                    onChange={(e) => setNewPortal({...newPortal, image: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500/50 transition-all font-mono text-sm"
                  />
                  <div className="mt-2 text-[8px] text-white/20 italic ml-2">
                    * 每一个门户都值得一颗属于自己的星球。
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-white/30 ml-2">入口图标</label>
                    <div className="grid grid-cols-4 gap-2 bg-white/5 p-2 rounded-xl border border-white/10">
                      {Object.keys(ICON_MAP).map(name => {
                        const Icon = ICON_MAP[name];
                        return (
                          <button
                            key={name}
                            type="button"
                            onClick={() => setNewPortal({...newPortal, iconName: name})}
                            className={`p-3 rounded-lg flex items-center justify-center transition-all ${newPortal.iconName === name ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20' : 'text-white/40 hover:bg-white/10'}`}
                          >
                            <Icon className="w-5 h-5" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-white/30 ml-2">主题色</label>
                    <select 
                      value={newPortal.accentClass}
                      onChange={(e) => setNewPortal({...newPortal, accentClass: e.target.value})}
                      className="w-full h-[68px] bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500/50"
                    >
                      <option value="bg-cyan-600">青色 (Cyan)</option>
                      <option value="bg-blue-600">蓝色 (Blue)</option>
                      <option value="bg-red-600">红色 (Red)</option>
                      <option value="bg-emerald-600">翠绿 (Emerald)</option>
                      <option value="bg-purple-600">紫色 (Purple)</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-white/30 ml-2">门户分类</label>
                  <div className="grid grid-cols-3 gap-4">
                    {categories.filter(c => c !== "全部").map(cat => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setNewPortal({...newPortal, category: cat})}
                        className={`py-3 rounded-xl border transition-all text-xs font-bold tracking-widest ${newPortal.category === cat ? 'bg-cyan-500 text-white border-cyan-400' : 'bg-white/5 text-white/40 border-white/10 hover:bg-white/10'}`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
                <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-4 rounded-xl transition-all shadow-xl shadow-cyan-500/20">
                  部署门户
                </button>
              </form>
            </div>
          </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style dangerouslySetInnerHTML={{ __html: `
        .bg-grid-white {
          background-image: radial-gradient(circle, rgba(255, 255, 255, 0.1) 1px, transparent 1px);
          background-size: 30px 30px;
        }
        .scanline {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(
            to bottom,
            rgba(255, 255, 255, 0) 0%,
            rgba(255, 255, 255, 0.02) 50%,
            rgba(255, 255, 255, 0) 100%
          );
          background-size: 100% 4px;
          z-index: 100;
          pointer-events: none;
          opacity: 0.1;
        }
      `}} />
    </div>
  );
}
