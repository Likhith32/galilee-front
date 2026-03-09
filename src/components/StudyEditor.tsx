import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles, Save, Download, Bold, Italic, Underline,
  AlignLeft, List, Heading2, Loader2, X,
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

interface EditorVerse {
  reference: string;
  text: string;
}

interface StudyEditorProps {
  verses: EditorVerse[];
}

const AI_ACTIONS = [
  { label: "Explain", icon: "💡", endpoint: "/ai/explain" },
  { label: "Expand", icon: "✨", endpoint: "/ai/expand" },
  { label: "Generate Sermon", icon: "🎤", endpoint: "/ai/sermon" },
  { label: "Cross Refs", icon: "🔗", endpoint: "/ai/crossrefs" },
];

const StudyEditor = ({ verses }: StudyEditorProps) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [lastAddedIndex, setLastAddedIndex] = useState(-1);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<any>(null);
  const [aiLabel, setAiLabel] = useState("");

  useEffect(() => {
    if (verses.length > 0 && verses.length - 1 !== lastAddedIndex) {
      setLastAddedIndex(verses.length - 1);
    }
  }, [verses.length, lastAddedIndex]);

  // ── Strip HTML tags from text ────────────────────────────────
  const stripHtml = (html: string): string => {
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  };

  // ── Get selected text or last verse text ────────────────────
  const getContextText = (): string => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim()) {
      return selection.toString().trim();
    }
    if (verses.length > 0) {
      const last = verses[verses.length - 1];
      return `${last.reference} — ${stripHtml(last.text)}`;
    }
    return "";
  };

  // ── AI action handler ───────────────────────────────────────
  const handleAiAction = async (action: typeof AI_ACTIONS[0]) => {
    const rawText = getContextText();
    if (!rawText) return;

    const text = stripHtml(rawText);

    setAiLoading(true);
    setAiLabel(action.label);
    setAiResult(null);

    try {
      const res = await fetch(`${API_BASE}${action.endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verse_text: text }),
      });
      const data = await res.json();
      setAiResult(data.data ?? data);
    } catch (err) {
      console.error("AI action error:", err);
      setAiResult({ error: "Failed to get AI response" });
    }
    setAiLoading(false);
  };

  // ── Export handler ──────────────────────────────────────────
  const handleExport = async (format: "pdf" | "docx") => {
    const editorContent = editorRef.current?.innerText || "";
    const verseTexts = verses.map((v) => `${v.reference}\n"${v.text}"`).join("\n\n");
    const fullContent = verseTexts + "\n\n---\n\n" + editorContent;

    try {
      const res = await fetch(`${API_BASE}/export/${format}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: fullContent, title: "Bible Study Notes" }),
      });

      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `Bible_Study_Notes.${format}`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error("Export error:", err);
    }
  };

  // ── Format command for toolbar ──────────────────────────────
  const execFormat = (command: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
  };

  // ── Render AI result ────────────────────────────────────────
  const renderAiResult = () => {
    if (!aiResult) return null;

    if (aiResult.error) {
      return <p className="text-sm text-destructive">{aiResult.error}</p>;
    }

    return (
      <div className="space-y-3 text-sm text-foreground/80">
        {/* Explanation response */}
        {aiResult.meaning && !aiResult.context && (
          <>
            <div>
              <p className="flex items-center gap-1.5 font-semibold text-foreground mb-1">🧠 Meaning</p>
              <p>{aiResult.meaning}</p>
            </div>
            <div>
              <p className="flex items-center gap-1.5 font-semibold text-foreground mb-1">📜 Historical Context</p>
              <p>{aiResult.historical_context}</p>
            </div>
            <div>
              <p className="flex items-center gap-1.5 font-semibold text-foreground mb-1">🙏 Life Application</p>
              <p>{aiResult.life_application}</p>
            </div>
          </>
        )}

        {/* Expand response */}
        {aiResult.context && (
          <>
            <div>
              <p className="flex items-center gap-1.5 font-semibold text-foreground mb-1">📜 Context</p>
              <p>{aiResult.context}</p>
            </div>
            <div>
              <p className="flex items-center gap-1.5 font-semibold text-foreground mb-1">🧠 Meaning</p>
              <p>{aiResult.meaning}</p>
            </div>
            <div>
              <p className="flex items-center gap-1.5 font-semibold text-foreground mb-1">🙏 Application</p>
              <p>{aiResult.application}</p>
            </div>
            {aiResult.cross_references && aiResult.cross_references.length > 0 && (
              <div>
                <p className="flex items-center gap-1.5 font-semibold text-foreground mb-1">🔗 Cross References</p>
                <div className="space-y-1 pl-1">
                  {aiResult.cross_references.map((v: any, i: number) => (
                    <p key={i} className="text-sm">
                      <span className="font-medium text-primary">{v.book} {v.chapter}:{v.verse}</span>
                      {" — "}{v.english}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* Sermon response */}
        {aiResult.title && (
          <>
            <p className="font-semibold text-primary text-base">{aiResult.title}</p>
            <p>{aiResult.introduction}</p>
            {aiResult.points?.map((pt: string, i: number) => (
              <p key={i}>• {pt}</p>
            ))}
            <p className="italic">{aiResult.conclusion}</p>
          </>
        )}

        {/* Cross refs response (standalone) */}
        {aiResult.references && !aiResult.context && (
          <div className="space-y-1">
            <p className="flex items-center gap-1.5 font-semibold text-foreground mb-1">🔗 Cross References</p>
            {aiResult.references.map((v: any, i: number) => (
              <p key={i}>
                <span className="font-medium text-primary">{v.book} {v.chapter}:{v.verse}</span>
                {" — "}{v.english}
              </p>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="sticky top-0 z-10 flex items-center justify-between bg-background/95 backdrop-blur-sm px-6 pt-5 pb-3">
        <h2 className="text-lg font-semibold text-foreground">Study Workspace</h2>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10">
            <Sparkles className="h-3.5 w-3.5" />
            AI Assistant
          </button>
          <button className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted">
            <Save className="h-3.5 w-3.5" />
            Save
          </button>
          <button
            onClick={() => handleExport("pdf")}
            className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Download className="h-3.5 w-3.5" />
            PDF
          </button>
          <button
            onClick={() => handleExport("docx")}
            className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Download className="h-3.5 w-3.5" />
            Word
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="sticky top-14 z-10 flex items-center gap-1 bg-background/95 backdrop-blur-sm px-6 pb-3">
        {[
          { Icon: Bold,      cmd: "bold" },
          { Icon: Italic,    cmd: "italic" },
          { Icon: Underline, cmd: "underline" },
          { Icon: AlignLeft, cmd: "justifyLeft" },
          { Icon: List,      cmd: "insertUnorderedList" },
          { Icon: Heading2,  cmd: "formatBlock", val: "h2" },
        ].map(({ Icon, cmd, val }, i) => (
          <button
            key={i}
            onMouseDown={(e) => {
              e.preventDefault();
              execFormat(cmd, val);
            }}
            className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Icon className="h-4 w-4" />
          </button>
        ))}
        <div className="mx-2 h-5 w-px bg-border" />
        {AI_ACTIONS.map((action) => (
          <button
            key={action.label}
            onClick={() => handleAiAction(action)}
            disabled={aiLoading}
            className="flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground transition-all duration-200 hover:border-primary/30 hover:bg-primary/5 hover:text-primary disabled:opacity-50"
          >
            <span className="text-xs">{action.icon}</span>
            {action.label}
          </button>
        ))}
      </div>

      {/* Canvas */}
      <div className="flex-1 overflow-y-auto px-6 pb-6">
        <div className="mx-auto max-w-3xl rounded-xl border border-border bg-canvas p-8 shadow-sm min-h-[500px]">
          {/* Added verses */}
          <AnimatePresence>
            {verses.map((verse, i) => (
              <motion.blockquote
                key={`${verse.reference}-${i}`}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4 }}
                className="mb-5 border-l-3 border-verse-border bg-gold-light/50 rounded-r-md py-3 px-4"
                style={{ borderLeftWidth: "3px" }}
              >
                <p className="font-serif text-[15px] leading-relaxed text-foreground/85 italic">
                  "{stripHtml(verse.text)}"
                </p>
                <p className="mt-1.5 text-xs font-semibold text-primary/70">— {verse.reference}</p>
              </motion.blockquote>
            ))}
          </AnimatePresence>

          {/* AI result panel */}
          {(aiLoading || aiResult) && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 rounded-lg border border-primary/20 bg-primary/5 p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-semibold text-primary flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4" />
                  AI — {aiLabel}
                </p>
                {!aiLoading && (
                  <button onClick={() => setAiResult(null)} className="text-muted-foreground hover:text-foreground transition-colors">
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              {aiLoading ? (
                <div className="flex items-center gap-2 py-4">
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground">Thinking...</p>
                </div>
              ) : (
                renderAiResult()
              )}
            </motion.div>
          )}

          {/* Editable area */}
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            className="min-h-[200px] font-sans text-[15px] leading-[1.8] text-foreground/80 focus:outline-none"
            data-placeholder="Begin your study notes here..."
            style={{
              caretColor: "hsl(var(--primary))",
            }}
          />
          {verses.length === 0 && (
            <p className="pointer-events-none -mt-[200px] text-sm text-muted-foreground/60 select-none">
              Search and add verses from the left panel to begin your study. Type your notes, reflections, and insights here...
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudyEditor;
