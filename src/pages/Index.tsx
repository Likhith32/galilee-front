import { useState } from "react";
import ScriptureSearch from "@/components/ScriptureSearch";
import StudyEditor from "@/components/StudyEditor";
import { BookOpen } from "lucide-react";

interface EditorVerse {
  reference: string;
  text: string;
}

const Index = () => {
  const [verses, setVerses] = useState<EditorVerse[]>([]);

  const handleAddVerse = (reference: string, text: string) => {
    setVerses((prev) => [...prev, { reference, text }]);
  };

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Top bar */}
      <header className="flex items-center gap-2.5 border-b border-border bg-background/95 backdrop-blur-sm px-6 py-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
          <BookOpen className="h-4 w-4 text-primary-foreground" />
        </div>
        <h1 className="text-base font-semibold text-foreground tracking-tight">
          Bible Study Workspace
        </h1>
        <span className="ml-1 rounded-full bg-gold-light px-2 py-0.5 text-[10px] font-medium text-accent-foreground">
          AI-Powered
        </span>
      </header>

      {/* Two-panel layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left panel - Scripture Search */}
        <div className="w-[40%] min-w-[320px] border-r border-panel-divider overflow-hidden">
          <ScriptureSearch onAddVerse={handleAddVerse} />
        </div>

        {/* Right panel - Study Editor */}
        <div className="flex-1 overflow-hidden">
          <StudyEditor verses={verses} />
        </div>
      </div>
    </div>
  );
};

export default Index;
