import { MessageSquareText } from "lucide-react";

export function HelpButton() {
  return (
    <button
      type="button"
      aria-label="Help and support"
      className="fixed bottom-8 right-8 z-50 grid size-15 cursor-pointer place-items-center rounded-full bg-accent text-white shadow-cta transition-colors duration-200 hover:bg-hover"
    >
      <MessageSquareText className="size-6" />
    </button>
  );
}
