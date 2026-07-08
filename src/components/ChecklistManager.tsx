import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Trash2, ClipboardCheck, Edit2, Check, X } from "lucide-react";
import { ChecklistItem } from "../types";

interface ChecklistManagerProps {
  checklist: ChecklistItem[];
  onAddRule: (question: string, description: string) => void;
  onRemoveRule: (id: string) => void;
  onUpdateRule: (id: string, question: string, description: string) => void;
}

export default function ChecklistManager({
  checklist,
  onAddRule,
  onRemoveRule,
  onUpdateRule
}: ChecklistManagerProps) {
  const [newQuestion, setNewQuestion] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editQuestion, setEditQuestion] = useState("");
  const [editDesc, setEditDesc] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim()) return;
    onAddRule(newQuestion.trim(), newDesc.trim());
    setNewQuestion("");
    setNewDesc("");
  };

  const startEdit = (item: ChecklistItem) => {
    setEditingId(item.id);
    setEditQuestion(item.question);
    setEditDesc(item.description);
  };

  const saveEdit = (id: string) => {
    if (!editQuestion.trim()) return;
    onUpdateRule(id, editQuestion.trim(), editDesc.trim());
    setEditingId(null);
  };

  return (
    <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 shadow-xl backdrop-blur-md" id="checklist-manager-section">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
          <ClipboardCheck className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight">Pre-Trade Entry Checklist</h2>
          <p className="text-xs text-zinc-400">Rules that MUST be satisfied and graded before pulling the trigger</p>
        </div>
      </div>

      {/* Add New Rule Form */}
      <form onSubmit={handleAdd} className="space-y-3 mb-6 p-4 rounded-2xl bg-zinc-900/40 border border-zinc-800" id="add-rule-form">
        <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Create Custom Entry Rule</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="e.g. Trend Alignment, Volume Retest"
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            className="bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm px-3.5 py-2 rounded-xl focus:outline-none focus:border-amber-500/50"
            id="rule-question-input"
          />
          <input
            type="text"
            placeholder="Description explaining validation conditions"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            className="bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm px-3.5 py-2 rounded-xl focus:outline-none focus:border-amber-500/50"
            id="rule-desc-input"
          />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="flex items-center space-x-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 active:scale-95 text-slate-950 text-xs font-bold rounded-xl transition"
            id="btn-add-rule"
          >
            <Plus className="w-4 h-4" />
            <span>Add Rule</span>
          </button>
        </div>
      </form>

      {/* Checklist Rules list */}
      <div className="space-y-3 max-h-72 overflow-y-auto pr-1" id="checklist-rules-list">
        {checklist.length === 0 ? (
          <div className="text-center py-8 text-zinc-500 border border-dashed border-zinc-800 rounded-2xl">
            <ClipboardCheck className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p className="text-xs">No checklist criteria defined. Create some rules above!</p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {checklist.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="group flex justify-between items-start p-4 rounded-2xl bg-zinc-900/20 hover:bg-zinc-900/50 border border-zinc-800/60 transition"
              >
                {editingId === item.id ? (
                  <div className="flex-1 space-y-2 mr-3">
                    <input
                      type="text"
                      value={editQuestion}
                      onChange={(e) => setEditQuestion(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm px-3 py-1.5 rounded-lg focus:outline-none focus:border-amber-500"
                    />
                    <input
                      type="text"
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 text-xs px-3 py-1.5 rounded-lg focus:outline-none focus:border-amber-500"
                    />
                  </div>
                ) : (
                  <div className="flex-1 pr-4">
                    <div className="flex items-baseline space-x-2">
                      <span className="text-xs font-bold font-mono text-amber-500/80">Rule #{idx + 1}</span>
                      <h4 className="text-sm font-semibold text-white">{item.question}</h4>
                    </div>
                    {item.description && (
                      <p className="text-xs text-zinc-400 mt-1 pl-0.5">{item.description}</p>
                    )}
                  </div>
                )}

                <div className="flex items-center space-x-1 self-center">
                  {editingId === item.id ? (
                    <>
                      <button
                        onClick={() => saveEdit(item.id)}
                        className="p-1.5 rounded-lg hover:bg-emerald-500/10 text-emerald-400 transition"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="p-1.5 rounded-lg hover:bg-rose-500/10 text-rose-400 transition"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => startEdit(item)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white transition opacity-0 group-hover:opacity-100"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onRemoveRule(item.id)}
                        className="p-1.5 rounded-lg text-rose-500/40 hover:text-rose-400 hover:bg-rose-500/10 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
