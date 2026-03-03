import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Save, Download, Bold, Italic, Underline, AlignLeft, List, Heading2 } from "lucide-react";

interface EditorVerse {
  reference: string;
  text: string;
}

interface StudyEditorProps {
  verses: EditorVerse[];
}

const AI_ACTIONS = [
  { label: "Explain", icon: "💡" },
  { label: "Summarize", icon: "📝" },
  { label: "Generate Sermon", icon: "🎤" },
  { label: "Expand Selected", icon: "✨" },
];

const StudyEditor = ({ verses }: StudyEditorProps) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [lastAddedIndex, setLastAddedIndex] = useState(-1);

  useEffect(() => {
    if (verses.length > 0 && verses.length - 1 !== lastAddedIndex) {
      setLastAddedIndex(verses.length - 1);
    }
  }, [verses.length, lastAddedIndex]);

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
          <button className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted">
            <Download className="h-3.5 w-3.5" />
            Export
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="sticky top-14 z-10 flex items-center gap-1 bg-background/95 backdrop-blur-sm px-6 pb-3">
        {[Bold, Italic, Underline, AlignLeft, List, Heading2].map((Icon, i) => (
          <button
            key={i}
            className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Icon className="h-4 w-4" />
          </button>
        ))}
        <div className="mx-2 h-5 w-px bg-border" />
        {AI_ACTIONS.map((action) => (
          <button
            key={action.label}
            className="flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground transition-all duration-200 hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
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
                  "{verse.text}"
                </p>
                <p className="mt-1.5 text-xs font-semibold text-primary/70">— {verse.reference}</p>
              </motion.blockquote>
            ))}
          </AnimatePresence>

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
