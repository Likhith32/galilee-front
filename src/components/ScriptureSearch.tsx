import { useState } from "react";
import { Search } from "lucide-react";
import VerseCard from "./VerseCard";

const SAMPLE_VERSES = [
  { reference: "John 3:16", text: "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life." },
  { reference: "Psalm 23:1", text: "The Lord is my shepherd; I shall not want." },
  { reference: "Proverbs 3:5-6", text: "Trust in the Lord with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths." },
  { reference: "Romans 8:28", text: "And we know that all things work together for good to them that love God, to them who are the called according to his purpose." },
  { reference: "Isaiah 40:31", text: "But they that wait upon the Lord shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint." },
  { reference: "Philippians 4:13", text: "I can do all things through Christ which strengtheneth me." },
];

const VERSIONS = ["KJV", "NIV", "ESV"];

interface ScriptureSearchProps {
  onAddVerse: (reference: string, text: string) => void;
}

const ScriptureSearch = ({ onAddVerse }: ScriptureSearchProps) => {
  const [query, setQuery] = useState("");
  const [version, setVersion] = useState("KJV");
  const [isFocused, setIsFocused] = useState(false);

  const filtered = query.trim()
    ? SAMPLE_VERSES.filter(
        (v) =>
          v.reference.toLowerCase().includes(query.toLowerCase()) ||
          v.text.toLowerCase().includes(query.toLowerCase())
      )
    : SAMPLE_VERSES;

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm px-5 pt-5 pb-3 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Scripture Search</h2>
          <select
            value={version}
            onChange={(e) => setVersion(e.target.value)}
            className="rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
          >
            {VERSIONS.map((v) => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
        </div>
        <div
          className={`relative rounded-lg border bg-card shadow-sm transition-all duration-300 ${
            isFocused ? "border-primary/40 shadow-md ring-2 ring-primary/10" : "border-border"
          }`}
        >
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search verse, chapter, or keyword..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className="w-full rounded-lg bg-transparent py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
        </div>
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto px-5 pb-5 space-y-3">
        {filtered.map((verse, i) => (
          <VerseCard
            key={verse.reference}
            reference={`${verse.reference} (${version})`}
            text={verse.text}
            onAdd={() => onAddVerse(verse.reference, verse.text)}
            index={i}
          />
        ))}
        {filtered.length === 0 && (
          <p className="pt-8 text-center text-sm text-muted-foreground">
            No verses found for "{query}"
          </p>
        )}
      </div>
    </div>
  );
};

export default ScriptureSearch;
