import { useState, useRef, useCallback, useEffect } from "react";
import { Search, Loader2, Clock, ArrowRight } from "lucide-react";
import VerseCard from "./VerseCard";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";
const HISTORY_KEY = "bible-search-history";
const MAX_HISTORY = 8;

interface VerseResult {
  book: string;
  chapter: number;
  verse: number;
  english: string;
  telugu: string;
}

interface SearchResponse {
  success: boolean;
  query: string;
  query_type: string;
  total: number;
  results: VerseResult[];
  suggestions: string[];
}

interface ScriptureSearchProps {
  onAddVerse: (reference: string, text: string) => void;
}

const ScriptureSearch = ({ onAddVerse }: ScriptureSearchProps) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<VerseResult[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(HISTORY_KEY);
      if (saved) setSearchHistory(JSON.parse(saved));
    } catch { /* ignore */ }
  }, []);

  const saveToHistory = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    setSearchHistory((prev) => {
      const updated = [trimmed, ...prev.filter((h) => h !== trimmed)].slice(0, MAX_HISTORY);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  // ── Search API call ─────────────────────────────────────────
  const searchVerses = useCallback(async (value: string) => {
    if (!value.trim()) {
      setResults([]);
      setSuggestions([]);
      setHasSearched(false);
      return;
    }

    setLoading(true);
    setHasSearched(true);
    try {
      const res = await fetch(`${API_BASE}/search?q=${encodeURIComponent(value)}`);
      const data: SearchResponse = await res.json();
      setResults(data.results ?? []);
      setSuggestions(data.suggestions ?? []);
    } catch (err) {
      console.error("Search error:", err);
    }
    setLoading(false);
  }, []);

  // ── Autocomplete suggestions ────────────────────────────────
  const fetchSuggestions = useCallback(async (value: string) => {
    if (!value.trim() || value.length < 2) {
      setSuggestions([]);
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/suggest?q=${encodeURIComponent(value)}`);
      const data = await res.json();
      setSuggestions(data.suggestions ?? []);
      setShowDropdown(true);
    } catch { /* silent */ }
  }, []);

  const handleInputChange = (value: string) => {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchSuggestions(value);
      searchVerses(value);
    }, 400);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setQuery(suggestion);
    setShowDropdown(false);
    saveToHistory(suggestion);
    searchVerses(suggestion);
  };

  const handleHistoryClick = (term: string) => {
    setQuery(term);
    setShowDropdown(false);
    searchVerses(term);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && query.trim()) {
      saveToHistory(query);
      searchVerses(query);
      setShowDropdown(false);
    }
  };

  useEffect(() => {
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, []);

  const getReference = (v: VerseResult) => `${v.book} ${v.chapter}:${v.verse}`;

  const stripHtml = (html: string): string => {
    const div = document.createElement("div");
    div.innerHTML = html;
    return div.textContent || div.innerText || "";
  };

  // ── Decide what to show in the dropdown ─────────────────────
  const dropdownItems = showDropdown && !loading && suggestions.length > 0
    ? suggestions
    : [];

  const showHistory = isFocused && !query.trim() && searchHistory.length > 0;

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm px-5 pt-5 pb-3 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Scripture Search</h2>
        </div>

        {/* Search input */}
        <div className="relative">
          <div
            className={`relative rounded-lg border bg-card shadow-sm transition-all duration-300 ${
              isFocused ? "border-primary/40 shadow-md ring-2 ring-primary/10" : "border-border"
            }`}
          >
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search verse, chapter, keyword, or ask a question..."
              value={query}
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => { setIsFocused(true); setShowDropdown(true); }}
              onBlur={() => { setTimeout(() => { setIsFocused(false); setShowDropdown(false); }, 200); }}
              className="w-full rounded-lg bg-transparent py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </div>

          {/* Autocomplete / suggestion dropdown */}
          {dropdownItems.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1 z-20 rounded-lg border border-border bg-card shadow-lg overflow-hidden">
              <p className="px-4 py-1.5 text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
                Did you mean
              </p>
              {dropdownItems.map((s, i) => (
                <button
                  key={i}
                  onMouseDown={() => handleSuggestionClick(s)}
                  className="w-full flex items-center gap-2 px-4 py-2 text-left text-sm text-foreground hover:bg-accent transition-colors"
                >
                  <ArrowRight className="h-3 w-3 text-muted-foreground" />
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Search history dropdown */}
          {showHistory && (
            <div className="absolute left-0 right-0 top-full mt-1 z-20 rounded-lg border border-border bg-card shadow-lg overflow-hidden">
              <p className="px-4 py-1.5 text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
                Recent searches
              </p>
              {searchHistory.map((term, i) => (
                <button
                  key={i}
                  onMouseDown={() => handleHistoryClick(term)}
                  className="w-full flex items-center gap-2 px-4 py-2 text-left text-sm text-foreground hover:bg-accent transition-colors"
                >
                  <Clock className="h-3 w-3 text-muted-foreground" />
                  {term}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto px-5 pb-5 space-y-3">
        {loading && (
          <div className="flex items-center justify-center gap-2 pt-8">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Searching...</p>
          </div>
        )}

        {/* "Did you mean" inside results area when search returned 0 */}
        {!loading && hasSearched && results.length === 0 && suggestions.length > 0 && (
          <div className="pt-6 space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Did you mean:</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={() => handleSuggestionClick(s)}
                  className="rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-primary/10"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Verse cards */}
        {!loading &&
          results.map((verse, i) => (
            <VerseCard
              key={`${verse.book}-${verse.chapter}-${verse.verse}-${i}`}
              reference={getReference(verse)}
              english={verse.english}
              telugu={verse.telugu}
              onAdd={() => onAddVerse(getReference(verse), stripHtml(verse.english || verse.telugu))}
              onCopy={() => {
                const ref = getReference(verse);
                const txt = stripHtml(verse.english || verse.telugu);
                navigator.clipboard.writeText(`${ref} — ${txt}`);
              }}
              index={i}
            />
          ))}

        {/* No results & no suggestions */}
        {!loading && hasSearched && results.length === 0 && suggestions.length === 0 && (
          <div className="pt-8 text-center space-y-3">
            <p className="text-sm text-muted-foreground">
              No verses found for "<span className="font-medium text-foreground">{query}</span>"
            </p>
            <div className="text-xs text-muted-foreground space-y-1">
              <p className="font-medium">Try searching:</p>
              <p>📖 Book name — <span className="text-foreground">John</span></p>
              <p>📑 Book + chapter — <span className="text-foreground">Psalm 23</span></p>
              <p>📌 Book + chapter:verse — <span className="text-foreground">John 3:16</span></p>
              <p>🔍 Keyword — <span className="text-foreground">faith</span></p>
              <p>🤖 AI search — <span className="text-foreground">verses about fear</span></p>
            </div>
          </div>
        )}

        {/* Empty state */}
        {!loading && !hasSearched && (
          <div className="pt-8 text-center space-y-3">
            <p className="text-sm text-muted-foreground">
              Type a verse reference, keyword, or question to search
            </p>
            <div className="text-xs text-muted-foreground space-y-1">
              <p><span className="text-foreground font-medium">John 3:16</span> — exact verse</p>
              <p><span className="text-foreground font-medium">Psalm 23</span> — full chapter</p>
              <p><span className="text-foreground font-medium">faith</span> — keyword search</p>
              <p><span className="text-foreground font-medium">verses about fear</span> — AI search</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ScriptureSearch;
