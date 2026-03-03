import { motion } from "framer-motion";
import { Plus } from "lucide-react";

interface VerseCardProps {
  reference: string;
  text: string;
  onAdd: () => void;
  index: number;
}

const VerseCard = ({ reference, text, onAdd, index }: VerseCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06 }}
      className="group relative rounded-lg border border-border bg-card p-4 shadow-sm transition-shadow duration-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-primary mb-1.5">{reference}</p>
          <p className="font-serif text-[15px] leading-relaxed text-foreground/85">{text}</p>
        </div>
        <button
          onClick={onAdd}
          className="mt-0.5 flex-shrink-0 flex items-center gap-1 rounded-full bg-gold-light px-3 py-1.5 text-xs font-medium text-accent-foreground opacity-0 transition-all duration-200 group-hover:opacity-100 hover:bg-gold/20"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </div>
    </motion.div>
  );
};

export default VerseCard;
