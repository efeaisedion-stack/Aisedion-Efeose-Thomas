import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Compass,
  RefreshCw,
  LogOut,
  Plus,
  Clock,
  Sparkles,
  Edit2,
  Check,
  X
} from "lucide-react";
import { Trade, ChecklistItem } from "./types";
import { MOCK_TRADES, DEFAULT_CHECKLIST } from "./data/mockTrades";

// Import Custom Firebase configuration
import { auth, db, handleFirestoreError, OperationType } from "./lib/firebase";
import { onAuthStateChanged, signOut, User as FirebaseUser, updateProfile } from "firebase/auth";
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  setDoc, 
  doc, 
  deleteDoc, 
  getDocs, 
  writeBatch,
  updateDoc
} from "firebase/firestore";

// Import custom sub-components
import MetricCards from "./components/MetricCards";
import EquityChart from "./components/EquityChart";
import ChecklistManager from "./components/ChecklistManager";
import TradeLogTable from "./components/TradeLogTable";
import AddTradeModal from "./components/AddTradeModal";
import AiAnalysisView from "./components/AiAnalysisView";
import AuthScreen from "./components/AuthScreen";
import IntroSplash from "./components/IntroSplash";

export default function App() {
  const [introLoading, setIntroLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [currentTime, setCurrentTime] = useState("");
  const [traderName, setTraderName] = useState("");
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState("");
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText: string;
    isDanger: boolean;
    onConfirm: () => void | Promise<void>;
  }>({
    isOpen: false,
    title: "",
    message: "",
    confirmText: "",
    isDanger: false,
    onConfirm: () => {},
  });

  // Cinematic 7-second splash intro loading screen sequence
  useEffect(() => {
    const timer = setTimeout(() => {
      setIntroLoading(false);
    }, 7000);
    return () => clearTimeout(timer);
  }, []);

  // Track live user auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthChecking(false);
    });
    return unsubscribe;
  }, []);

  // Update traderName state when currentUser profile is loaded or modified
  useEffect(() => {
    if (currentUser) {
      const name = currentUser.displayName || currentUser.email?.split("@")[0] || "Trader";
      setTraderName(name);
      setTempName(name);
    }
  }, [currentUser]);

  // Sync Trades & Checklist Items from Firestore in real-time
  useEffect(() => {
    if (!currentUser) {
      setTrades([]);
      setChecklist([]);
      return;
    }

    const tradesQuery = query(
      collection(db, "trades"),
      where("userId", "==", currentUser.uid)
    );

    const checklistQuery = query(
      collection(db, "checklist"),
      where("userId", "==", currentUser.uid)
    );

    const unsubTrades = onSnapshot(tradesQuery, (snapshot) => {
      const fetchedTrades: Trade[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        fetchedTrades.push({
          id: doc.id,
          symbol: data.symbol || "",
          type: data.type || "LONG",
          entryDate: data.entryDate || "",
          exitDate: data.exitDate || "",
          entryPrice: Number(data.entryPrice) || 0,
          exitPrice: Number(data.exitPrice) || 0,
          quantity: Number(data.quantity) || 0,
          risk: Number(data.risk) || 0,
          pnl: Number(data.pnl) || 0,
          rr: Number(data.rr) || 0,
          setup: data.setup || "",
          checklistAnswers: data.checklistAnswers || {},
          notes: data.notes || "",
          complianceGrade: Number(data.complianceGrade) || 0
        });
      });
      // Sort newest trades first chronologically
      fetchedTrades.sort((a, b) => b.entryDate.localeCompare(a.entryDate) || b.id.localeCompare(a.id));
      setTrades(fetchedTrades);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "trades");
    });

    const unsubChecklist = onSnapshot(checklistQuery, (snapshot) => {
      const fetchedChecklist: ChecklistItem[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        fetchedChecklist.push({
          id: doc.id,
          question: data.question || "",
          description: data.description || ""
        });
      });
      setChecklist(fetchedChecklist);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "checklist");
    });

    return () => {
      unsubTrades();
      unsubChecklist();
    };
  }, [currentUser]);

  // Seeding check to populate demo data for brand new users
  useEffect(() => {
    if (!currentUser) return;

    const seedDataIfNeeded = async () => {
      try {
        const tradesRef = collection(db, "trades");
        const checklistRef = collection(db, "checklist");

        const tQuery = query(tradesRef, where("userId", "==", currentUser.uid));
        const cQuery = query(checklistRef, where("userId", "==", currentUser.uid));

        const [tSnap, cSnap] = await Promise.all([
          getDocs(tQuery),
          getDocs(cQuery)
        ]);

        if (cSnap.empty) {
          console.log("Seeding beautiful default playbook checklist for brand new user...");
          const batch = writeBatch(db);
          DEFAULT_CHECKLIST.forEach((item) => {
            const docRef = doc(checklistRef, `${currentUser.uid}_${item.id}`);
            batch.set(docRef, {
              userId: currentUser.uid,
              question: item.question,
              description: item.description
            });
          });
          await batch.commit();
        }

        if (tSnap.empty) {
          console.log("Seeding beautiful demo dataset of trades for brand new user...");
          const batch = writeBatch(db);
          MOCK_TRADES.forEach((trade) => {
            const docRef = doc(tradesRef, `${currentUser.uid}_${trade.id}`);
            const mappedAnswers: Record<string, boolean> = {};
            if (trade.checklistAnswers) {
              Object.entries(trade.checklistAnswers).forEach(([key, val]) => {
                mappedAnswers[`${currentUser.uid}_${key}`] = val;
              });
            }
            batch.set(docRef, {
              userId: currentUser.uid,
              symbol: trade.symbol,
              type: trade.type,
              entryDate: trade.entryDate,
              exitDate: trade.exitDate,
              entryPrice: trade.entryPrice,
              exitPrice: trade.exitPrice,
              quantity: trade.quantity,
              risk: trade.risk,
              pnl: trade.pnl,
              rr: trade.rr,
              setup: trade.setup,
              checklistAnswers: mappedAnswers,
              notes: trade.notes || "",
              complianceGrade: trade.complianceGrade
            });
          });
          await batch.commit();
        }
      } catch (error) {
        console.error("Error auto-seeding new profile data:", error);
        handleFirestoreError(error, OperationType.WRITE, "seeding");
      }
    };

    seedDataIfNeeded();
  }, [currentUser]);

  // Fetch API configurations for Gemini key availability
  useEffect(() => {
    fetch("/api/config")
      .then((res) => res.json())
      .then((data) => setHasApiKey(data.hasApiKey))
      .catch(() => setHasApiKey(false));
  }, []);

  // Live UTC system clock for HUD
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString(undefined, {
          hour: "2-digit",
          minute: "2-digit",
          timeZoneName: "short"
        })
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Handle adding a completed position
  const handleAddTrade = async (newTradeData: Omit<Trade, "id" | "complianceGrade">) => {
    if (!currentUser) return;

    // Recalculate compliance grade dynamically based on active rules
    const metCount = Object.keys(newTradeData.checklistAnswers || {}).filter(
      (key) => newTradeData.checklistAnswers[key] === true && checklist.some((c) => c.id === key)
    ).length;

    const grade = checklist.length > 0 ? Math.round((metCount / checklist.length) * 100) : 0;

    // Sanitize values to prevent Firestore errors with undefined or NaN
    const sanitizeNum = (val: any, fallback = 0): number => {
      const num = Number(val);
      return isNaN(num) || !isFinite(num) ? fallback : num;
    };

    try {
      const tradesRef = collection(db, "trades");
      const newDocRef = doc(tradesRef); // auto-generate secure Firestore ID
      
      const payload = {
        userId: currentUser.uid,
        symbol: (newTradeData.symbol || "").trim().toUpperCase(),
        type: newTradeData.type || "LONG",
        entryDate: newTradeData.entryDate || new Date().toISOString().split("T")[0],
        exitDate: newTradeData.exitDate || new Date().toISOString().split("T")[0],
        entryPrice: sanitizeNum(newTradeData.entryPrice),
        exitPrice: sanitizeNum(newTradeData.exitPrice),
        quantity: sanitizeNum(newTradeData.quantity, 1),
        risk: sanitizeNum(newTradeData.risk, 100),
        pnl: sanitizeNum(newTradeData.pnl),
        rr: sanitizeNum(newTradeData.rr),
        setup: newTradeData.setup || "Support Bounce",
        checklistAnswers: newTradeData.checklistAnswers || {},
        notes: newTradeData.notes || "",
        complianceGrade: grade
      };

      await setDoc(newDocRef, payload);
    } catch (err) {
      console.error("Failed to log trade to database:", err);
      handleFirestoreError(err, OperationType.CREATE, "trades");
    }
  };

  // Handle removing a position
  const handleRemoveTrade = async (id: string) => {
    if (!currentUser) return;
    try {
      await deleteDoc(doc(db, "trades", id));
    } catch (err) {
      console.error("Failed to delete position from database:", err);
      handleFirestoreError(err, OperationType.DELETE, "trades/" + id);
    }
  };

  // Handle updating an existing position (e.g., date edits)
  const handleUpdateTrade = async (id: string, updatedFields: Partial<Trade>) => {
    if (!currentUser) return;
    try {
      const tradeDocRef = doc(db, "trades", id);
      await updateDoc(tradeDocRef, updatedFields);
    } catch (err) {
      console.error("Failed to update position in database:", err);
      handleFirestoreError(err, OperationType.UPDATE, "trades/" + id);
    }
  };

  // Handle adding custom playbook rule
  const handleAddRule = async (question: string, description: string) => {
    if (!currentUser) return;
    try {
      const checklistRef = collection(db, "checklist");
      const newDocRef = doc(checklistRef);
      await setDoc(newDocRef, {
        userId: currentUser.uid,
        question,
        description
      });
    } catch (err) {
      console.error("Failed to add playbook rule:", err);
      handleFirestoreError(err, OperationType.CREATE, "checklist");
    }
  };

  // Handle deleting custom playbook rule
  const handleRemoveRule = async (id: string) => {
    if (!currentUser) return;
    try {
      await deleteDoc(doc(db, "checklist", id));
    } catch (err) {
      console.error("Failed to remove rule:", err);
      handleFirestoreError(err, OperationType.DELETE, "checklist/" + id);
    }
  };

  // Handle modifying playbook rule
  const handleUpdateRule = async (id: string, question: string, description: string) => {
    if (!currentUser) return;
    try {
      await setDoc(doc(db, "checklist", id), {
        userId: currentUser.uid,
        question,
        description
      }, { merge: true });
    } catch (err) {
      console.error("Failed to update playbook rule:", err);
      handleFirestoreError(err, OperationType.UPDATE, "checklist/" + id);
    }
  };

  // Complete clean wipe and restore to original mock seed dataset
  const handleResetToDemo = () => {
    if (!currentUser) return;
    setConfirmModal({
      isOpen: true,
      title: "Load AuraTrade Demo",
      message: "This will completely clear your custom journal logs and restore the beautiful pre-populated seed trading data. Continue?",
      confirmText: "Load Demo Data",
      isDanger: false,
      onConfirm: async () => {
        try {
          const batch = writeBatch(db);

          // Delete current trades
          const tradesQuery = query(collection(db, "trades"), where("userId", "==", currentUser.uid));
          const tradesSnap = await getDocs(tradesQuery);
          tradesSnap.forEach((docSnap) => batch.delete(docSnap.ref));

          // Delete current checklist rules
          const checklistQuery = query(collection(db, "checklist"), where("userId", "==", currentUser.uid));
          const checklistSnap = await getDocs(checklistQuery);
          checklistSnap.forEach((docSnap) => batch.delete(docSnap.ref));

          await batch.commit();

          // Seed fresh copy of standard demo datasets
          const seedBatch = writeBatch(db);
          const tradesRef = collection(db, "trades");
          const checklistRef = collection(db, "checklist");

          DEFAULT_CHECKLIST.forEach((item) => {
            const docRef = doc(checklistRef, `${currentUser.uid}_${item.id}`);
            seedBatch.set(docRef, {
              userId: currentUser.uid,
              question: item.question,
              description: item.description
            });
          });

          MOCK_TRADES.forEach((trade) => {
            const docRef = doc(tradesRef, `${currentUser.uid}_${trade.id}`);
            const mappedAnswers: Record<string, boolean> = {};
            if (trade.checklistAnswers) {
              Object.entries(trade.checklistAnswers).forEach(([key, val]) => {
                mappedAnswers[`${currentUser.uid}_${key}`] = val;
              });
            }
            seedBatch.set(docRef, {
              userId: currentUser.uid,
              symbol: trade.symbol,
              type: trade.type,
              entryDate: trade.entryDate,
              exitDate: trade.exitDate,
              entryPrice: trade.entryPrice,
              exitPrice: trade.exitPrice,
              quantity: trade.quantity,
              risk: trade.risk,
              pnl: trade.pnl,
              rr: trade.rr,
              setup: trade.setup,
              checklistAnswers: mappedAnswers,
              notes: trade.notes || "",
              complianceGrade: trade.complianceGrade
            });
          });

          await seedBatch.commit();
        } catch (err) {
          console.error("Failed to reset journal data to demo:", err);
          handleFirestoreError(err, OperationType.WRITE, "resetToDemo");
        }
      }
    });
  };

  // Wipe all position history
  const handleClearAll = () => {
    if (!currentUser) return;
    setConfirmModal({
      isOpen: true,
      title: "Clear All Logs",
      message: "Are you sure you want to permanently delete ALL logged trades? This cannot be undone.",
      confirmText: "Delete Everything",
      isDanger: true,
      onConfirm: async () => {
        try {
          const tradesQuery = query(collection(db, "trades"), where("userId", "==", currentUser.uid));
          const tradesSnap = await getDocs(tradesQuery);
          const batch = writeBatch(db);
          tradesSnap.forEach((docSnap) => batch.delete(docSnap.ref));
          await batch.commit();
        } catch (err) {
          console.error("Failed to clear trade history:", err);
          handleFirestoreError(err, OperationType.DELETE, "clearAll");
        }
      }
    });
  };

  // Sign out user session
  const handleSignOut = () => {
    signOut(auth).catch((err) => console.error("Sign out failure:", err));
  };

  // Cinematic 7-second splash intro screen
  if (introLoading) {
    return <IntroSplash />;
  }

  // Loading indicator for authorization check
  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#09090b] flex flex-col justify-center items-center font-sans text-zinc-400">
        <div className="w-10 h-10 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
        <span className="text-xs font-semibold tracking-widest uppercase font-mono">Verifying Credentials...</span>
      </div>
    );
  }

  // Not authenticated? Show the sleek secure entry screen
  if (!currentUser) {
    return <AuthScreen onAuthSuccess={() => {}} />;
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col font-sans" id="journal-root">
      {/* HUD Bar */}
      <div className="bg-zinc-900/40 border-b border-zinc-800/80 px-6 py-2.5 flex flex-wrap justify-between items-center text-xs text-zinc-400 gap-3">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1.5">
            <Clock className="w-3.5 h-3.5 text-zinc-500" />
            <span className="font-mono text-zinc-300">{currentTime}</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-medium text-zinc-300">SYSTEM: ONLINE</span>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <span className="font-mono text-zinc-400">
            Playbook Compliance Rules: <strong className="text-amber-400 font-bold">{checklist.length} Active</strong>
          </span>
          <span className="font-mono text-zinc-400">
            Total Positions: <strong className="text-emerald-400 font-bold">{trades.length}</strong>
          </span>
          <span className="font-mono text-zinc-400 flex items-center space-x-1">
            <span>AI Status:</span>
            {hasApiKey ? (
              <span className="text-violet-400 font-bold bg-violet-500/10 px-1.5 py-0.5 rounded border border-violet-500/20">READY</span>
            ) : (
              <span className="text-amber-400 font-bold bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20" title="API Key configured in environment. Example mock analysis is active.">LOCAL_MOCK</span>
            )}
          </span>
        </div>
      </div>

      {/* Main Header / Branding */}
      <header className="px-6 py-6 border-b border-zinc-900 bg-zinc-950/20">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center space-x-2 text-violet-400 mb-1">
              <Compass className="w-4 h-4" />
              <span className="text-xs font-semibold tracking-wider uppercase font-mono">AuraTrade Console</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
                WELCOME,
              </h1>
              {isEditingName ? (
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    className="bg-zinc-950 border border-zinc-800 text-emerald-400 text-lg md:text-2xl font-extrabold px-3 py-1 rounded-xl focus:outline-none focus:border-zinc-700 font-sans tracking-tight"
                    autoFocus
                    maxLength={20}
                    onKeyDown={async (e) => {
                      if (e.key === "Enter") {
                        if (tempName.trim()) {
                          try {
                            await updateProfile(currentUser!, { displayName: tempName.trim() });
                            setTraderName(tempName.trim());
                            setIsEditingName(false);
                          } catch (err) {
                            console.error(err);
                          }
                        }
                      } else if (e.key === "Escape") {
                        setTempName(traderName);
                        setIsEditingName(false);
                      }
                    }}
                  />
                  <button
                    onClick={async () => {
                      if (tempName.trim()) {
                        try {
                          await updateProfile(currentUser!, { displayName: tempName.trim() });
                          setTraderName(tempName.trim());
                          setIsEditingName(false);
                        } catch (err) {
                          console.error(err);
                        }
                      }
                    }}
                    className="p-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg transition border border-emerald-500/20 cursor-pointer"
                    title="Save Name"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      setTempName(traderName);
                      setIsEditingName(false);
                    }}
                    className="p-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 rounded-lg transition border border-zinc-800 cursor-pointer"
                    title="Cancel"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-2 group">
                  <span className="text-2xl md:text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-zinc-400 uppercase">
                    {traderName || "TRADER"}
                  </span>
                  <button
                    onClick={() => setIsEditingName(true)}
                    className="opacity-100 md:opacity-0 group-hover:opacity-100 transition p-1.5 text-zinc-500 hover:text-zinc-300 cursor-pointer"
                    title="Edit personalized display name"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 align-middle">PRO TRADER</span>
                </div>
              )}
            </div>
            <p className="text-xs text-zinc-400 mt-1 max-w-xl">
              Professional Grade Trade Journal & Behavioral Risk Audit panel. Track execution efficiency and trade compliance ratings.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {/* Reset to Mock Button */}
            <button
              onClick={handleResetToDemo}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl border border-zinc-800 hover:bg-zinc-800/40 text-zinc-300 text-xs font-semibold transition cursor-pointer"
              title="Reset trade logs and checklist back to demo dataset"
              id="btn-reset-demo"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Load AuraTrade Demo</span>
            </button>

            {/* Clear all trades */}
            {trades.length > 0 && (
              <button
                onClick={handleClearAll}
                className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl border border-rose-950 hover:bg-rose-950/20 text-rose-400 text-xs font-semibold transition cursor-pointer"
                id="btn-clear-all"
              >
                <span>Clear All Logs</span>
              </button>
            )}

            {/* Log Trade Trigger */}
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center space-x-1.5 px-4.5 py-2 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-zinc-950 text-xs font-extrabold rounded-xl shadow-lg shadow-emerald-500/10 transition duration-150 cursor-pointer"
              id="btn-log-trade-trigger"
            >
              <Plus className="w-4 h-4 stroke-[3px]" />
              <span>Add New Trade</span>
            </button>

            {/* Log Out Button */}
            <button
              onClick={handleSignOut}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl border border-zinc-800 hover:bg-zinc-800/40 text-zinc-400 hover:text-white text-xs font-semibold transition cursor-pointer"
              title="Sign Out of Your Profile"
              id="btn-sign-out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 px-6 py-8 max-w-7xl mx-auto w-full space-y-8" id="journal-main-content">
        {/* Metric Cards Banner */}
        <MetricCards trades={trades} />

        {/* Mid-Section: Chart + Playbook */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="dashboard-bento-grid">
          {/* Equity Curves and Monthly Bar graphs */}
          <div className="lg:col-span-2">
            <EquityChart trades={trades} userId={currentUser?.uid} />
          </div>

          {/* Checklist Playbook Manager */}
          <div>
            <ChecklistManager
              checklist={checklist}
              onAddRule={handleAddRule}
              onRemoveRule={handleRemoveRule}
              onUpdateRule={handleUpdateRule}
            />
          </div>
        </div>

        {/* Gemini AI Performance Analyst Section */}
        <AiAnalysisView trades={trades} checklist={checklist} />

        {/* Bottom Section: Trade logs tabular view */}
        <TradeLogTable
          trades={trades}
          checklist={checklist}
          onRemoveTrade={handleRemoveTrade}
          onUpdateTrade={handleUpdateTrade}
          onAddTradeTrigger={() => setIsAddModalOpen(true)}
        />
      </main>

      {/* Footer */}
      <footer className="mt-auto px-6 py-6 border-t border-zinc-900 text-center text-xs text-zinc-500 bg-[#09090b]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
          <span>
            AuraTrade Console © {new Date().getFullYear()} {traderName.toUpperCase()}. All rights reserved.
          </span>
          <span className="font-mono text-[10px] text-zinc-600">
            PORT: 3000 | LATENCY: OK | CONSOLE V2.0.0
          </span>
        </div>
      </footer>

      {/* Log Trade Modal dialog overlay */}
      <AnimatePresence>
        {isAddModalOpen && (
          <AddTradeModal
            checklist={checklist}
            isOpen={isAddModalOpen}
            onClose={() => setIsAddModalOpen(false)}
            onAddTrade={handleAddTrade}
          />
        )}
      </AnimatePresence>

      {/* Custom Confirmation Modal */}
      <AnimatePresence>
        {confirmModal.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
              className="absolute inset-0 bg-zinc-950/85 backdrop-blur-sm"
            />
            
            {/* Dialog Card */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-md overflow-hidden rounded-2xl border border-zinc-800 bg-[#0c0c0e] p-6 shadow-2xl z-10"
            >
              <div className="flex items-start space-x-4">
                <div className={`p-3 rounded-xl ${confirmModal.isDanger ? 'bg-rose-500/10 text-rose-400 border border-rose-500/25' : 'bg-amber-500/10 text-amber-400 border border-amber-500/25'}`}>
                  {confirmModal.isDanger ? (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  ) : (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                </div>
                
                <div className="flex-1">
                  <h3 className="text-base font-bold text-white tracking-tight">
                    {confirmModal.title}
                  </h3>
                  <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                    {confirmModal.message}
                  </p>
                </div>
              </div>
              
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                  className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-semibold rounded-xl border border-zinc-800 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    setConfirmModal(prev => ({ ...prev, isOpen: false }));
                    await confirmModal.onConfirm();
                  }}
                  className={`px-4 py-2 text-xs font-semibold rounded-xl transition cursor-pointer ${
                    confirmModal.isDanger
                      ? "bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-600/15"
                      : "bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold"
                  }`}
                >
                  {confirmModal.confirmText}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
