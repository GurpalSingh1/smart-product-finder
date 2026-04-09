/**
 * Chatbot.tsx — AI Shopping Assistant floating chatbot component.
 *
 * This is a RULE-BASED chatbot — no external API calls, all logic is local.
 * It reads products from the backend and filters them based on keywords
 * the user types, such as budget, category, or features.
 *
 * Features:
 * - Floating button fixed at bottom-right of every page
 * - Animated slide-up chat window
 * - Welcome message + suggested question buttons
 * - Typing indicator (3 dots) for 800ms before response
 * - Mini product cards in chat results with link to detail page
 * - Full chat history during the session
 */

import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useProducts } from "../hooks/useProducts";
import type { ChatMessage, Product } from "../types";
import { formatPrice } from "../types";

// ─── Suggested questions shown in the chat window ───────────────────────────

/** Pre-defined example questions displayed as clickable suggestion chips */
const SUGGESTED_QUESTIONS = [
  "Show best phones under ₹20000",
  "Suggest a good laptop for students",
  "Best budget headphones",
  "Show gaming products",
  "Affordable fashion items",
] as const;

// ─── Chatbot rule engine ─────────────────────────────────────────────────────

/**
 * Extract a budget (in rupees) from the user message.
 * Handles patterns like "under 20000", "₹15000", "below 5000", "within 10000"
 */
function parseBudget(message: string): number | null {
  // Remove commas so "20,000" works too
  const cleaned = message.replace(/,/g, "");

  // Match patterns: under/below/within/upto/≤ followed by optional ₹ and number
  const patterns = [
    /(?:under|below|within|upto|up\s+to|less\s+than|max|maximum|≤)\s*₹?\s*(\d+)/i,
    /₹\s*(\d+)/i, // "₹20000" with no keyword
    /(\d+)\s*(?:rs|rupees?|inr)/i, // "20000 rupees"
  ];

  for (const pattern of patterns) {
    const match = cleaned.match(pattern);
    if (match) {
      return Number.parseInt(match[1], 10);
    }
  }
  return null;
}

/**
 * Detect which product category the user is asking about.
 * Returns a lowercase Category string or null.
 */
function parseCategory(message: string): string | null {
  const msg = message.toLowerCase();

  // Map of keywords to category names (must match backend Category type)
  const categoryMap: Array<[RegExp, string]> = [
    [/\b(phone|smartphone|mobile|iphone|android)\b/, "Smartphones"],
    [/\b(laptop|notebook|macbook|chromebook)\b/, "Laptops"],
    [/\b(headphone|earphone|earbud|headset|earplug)\b/, "Electronics"],
    [/\b(gaming|gamer|game|ps5|xbox|console)\b/, "Electronics"],
    [
      /\b(fashion|clothing|clothes|shirt|dress|kurta|jeans|t-shirt|tshirt)\b/,
      "Fashion",
    ],
    [/\b(shoe|footwear|sneaker|sandal|boot|slipper)\b/, "Shoes"],
    [
      /\b(accessory|accessories|watch|bag|wallet|belt|glasses|sunglasses)\b/,
      "Accessories",
    ],
    [/\b(electronic|gadget|device)\b/, "Electronics"],
  ];

  for (const [pattern, category] of categoryMap) {
    if (pattern.test(msg)) return category;
  }
  return null;
}

/**
 * Detect feature keywords in the user message.
 * Returns an array of matched feature strings.
 */
function parseFeatures(message: string): string[] {
  const msg = message.toLowerCase();
  const features: string[] = [];

  if (/\b(student|college|study|education|school)\b/.test(msg))
    features.push("student");
  if (/\b(gaming|gamer|game)\b/.test(msg)) features.push("gaming");
  if (/\b(budget|cheap|affordable|economic|low.?cost|inexpensive)\b/.test(msg))
    features.push("budget");
  if (/\b(best|top|premium|pro|flagship)\b/.test(msg)) features.push("best");
  if (/\b(camera|photo|photography)\b/.test(msg)) features.push("camera");
  if (/\b(battery|long.?lasting)\b/.test(msg)) features.push("battery");
  if (/\b(lightweight|light|thin|slim|portable)\b/.test(msg))
    features.push("lightweight");

  return features;
}

/**
 * Core rule-based chatbot engine.
 * Takes the user message + full product list, returns matching products + a reply text.
 */
function runChatbotLogic(
  message: string,
  allProducts: Product[],
): { replyText: string; products: Product[] } {
  const budget = parseBudget(message);
  const category = parseCategory(message);
  const features = parseFeatures(message);
  const msg = message.toLowerCase();

  // Start with all products, then narrow down
  let filtered = [...allProducts];

  // 1. Filter by category if detected
  if (category) {
    filtered = filtered.filter(
      (p) => p.category.toLowerCase() === category.toLowerCase(),
    );
  }

  // 2. Filter by budget if a number was found
  if (budget !== null) {
    filtered = filtered.filter((p) => Number(p.price) <= budget);
  }

  // 3. Filter by feature keywords in product name, description, or features array
  if (features.length > 0) {
    filtered = filtered.filter((p) => {
      const productText =
        `${p.name} ${p.description} ${p.features.join(" ")}`.toLowerCase();
      return features.some((f) => productText.includes(f));
    });
  }

  // 4. Sort by rating descending (best first), then by price ascending
  filtered.sort((a, b) => {
    if (b.rating !== a.rating) return b.rating - a.rating;
    return Number(a.price) - Number(b.price);
  });

  // Limit to top 4 products
  const top = filtered.slice(0, 4);

  // Build a natural-language reply based on what was detected
  let replyText = "";

  if (top.length === 0) {
    // No matches found
    if (budget !== null && category) {
      replyText = `Hmm, I couldn't find any ${category.toLowerCase()} products under ₹${budget.toLocaleString("en-IN")}. Try increasing your budget or browsing all products.`;
    } else if (budget !== null) {
      replyText = `I couldn't find products under ₹${budget.toLocaleString("en-IN")} matching your request. Try a higher budget or a different category.`;
    } else if (category) {
      replyText = `I don't have any ${category.toLowerCase()} products in stock right now. Check back soon!`;
    } else {
      replyText =
        "I'm not sure what you're looking for. Try asking something like 'phones under ₹15000' or 'best laptop for students'.";
    }
    return { replyText, products: [] };
  }

  // Build a friendly intro message
  if (budget !== null && category) {
    replyText = `Here are some great ${category.toLowerCase()} options under ₹${budget.toLocaleString("en-IN")}:`;
  } else if (budget !== null) {
    replyText = `I found some budget-friendly options for you under ₹${budget.toLocaleString("en-IN")}:`;
  } else if (category) {
    const featureHint = features.includes("student")
      ? "perfect for students"
      : features.includes("gaming")
        ? "great for gaming"
        : features.includes("budget")
          ? "budget-friendly"
          : "top-rated";
    replyText = `Here are some ${featureHint} ${category.toLowerCase()} options:`;
  } else if (features.includes("budget")) {
    replyText = "Here are some affordable options that won't break the bank:";
  } else if (
    msg.includes("best") ||
    msg.includes("top") ||
    msg.includes("recommend")
  ) {
    replyText = "Here are my top recommendations for you:";
  } else {
    replyText = "Here's what I found for you:";
  }

  return { replyText, products: top };
}

// ─── Typing indicator sub-component ─────────────────────────────────────────

/** Three bouncing dots shown while the bot is "thinking" */
function TypingIndicator() {
  return (
    <div
      className="flex items-center gap-1 px-3 py-2 bg-muted rounded-2xl rounded-tl-sm w-fit"
      aria-label="Bot is typing"
      data-ocid="chatbot-typing"
    >
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="w-2 h-2 rounded-full bg-muted-foreground block"
          animate={{ y: [0, -5, 0] }}
          transition={{
            duration: 0.6,
            repeat: Number.POSITIVE_INFINITY,
            delay: i * 0.15,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

// ─── Mini product card shown inside chat results ─────────────────────────────

/** Compact product card rendered as a chat bubble attachment */
function ChatProductCard({ product }: { product: Product }) {
  return (
    <Link
      to="/products/$productId"
      params={{ productId: product.id.toString() }}
      className="flex items-center gap-2 p-2 bg-background border border-border rounded-xl hover:border-primary/50 hover:shadow-card transition-smooth group"
      data-ocid="chatbot-product-card"
    >
      {/* Product thumbnail */}
      <img
        src={product.image || "/assets/images/placeholder.svg"}
        alt={product.name}
        className="w-12 h-12 object-cover rounded-lg flex-shrink-0 bg-muted"
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).src =
            "/assets/images/placeholder.svg";
        }}
      />

      {/* Product info */}
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-foreground truncate group-hover:text-primary transition-colors">
          {product.name}
        </p>
        <p className="text-xs text-primary font-bold mt-0.5">
          {formatPrice(product.price)}
        </p>
        {/* Star rating */}
        <div className="flex items-center gap-0.5 mt-0.5">
          <span className="text-yellow-500 text-xs">★</span>
          <span className="text-xs text-muted-foreground">
            {product.rating.toFixed(1)}
          </span>
        </div>
      </div>

      {/* Arrow indicator */}
      <span className="text-muted-foreground/50 group-hover:text-primary text-xs transition-colors">
        →
      </span>
    </Link>
  );
}

// ─── Message bubble sub-component ────────────────────────────────────────────

/** Renders a single chat message — user bubble (right) or bot bubble (left) */
function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`flex flex-col gap-1 ${isUser ? "items-end" : "items-start"}`}
    >
      {/* Text bubble */}
      <div
        className={`
          max-w-[85%] px-3 py-2 rounded-2xl text-sm leading-relaxed
          ${
            isUser
              ? "bg-primary text-primary-foreground rounded-tr-sm"
              : "bg-muted text-foreground rounded-tl-sm"
          }
        `}
      >
        {message.content}
      </div>

      {/* Product cards (bot only) */}
      {!isUser && message.products && message.products.length > 0 && (
        <div className="w-full flex flex-col gap-1.5 mt-1">
          {message.products.map((product) => (
            <ChatProductCard key={product.id.toString()} product={product} />
          ))}
        </div>
      )}
    </motion.div>
  );
}

// ─── Main Chatbot component ───────────────────────────────────────────────────

/**
 * Chatbot — floating AI Shopping Assistant.
 *
 * Usage: Drop <Chatbot /> anywhere in the component tree (e.g. Layout.tsx).
 * It renders a fixed floating button at the bottom-right corner of every page.
 */
export function Chatbot() {
  // Whether the chat window is open
  const [isOpen, setIsOpen] = useState(false);

  // Full conversation history
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  // The text currently typed in the input field
  const [inputText, setInputText] = useState("");

  // True while the bot is "thinking" (typing indicator shown)
  const [isTyping, setIsTyping] = useState(false);

  // True once user has sent first message (hides suggested questions after use)
  const [hasChatted, setHasChatted] = useState(false);

  // Ref to auto-scroll the messages container to the bottom
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch all products from the backend (used by the rule engine)
  const { data: products = [] } = useProducts();

  // Scroll to bottom after each render when chat is open
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }); // intentionally no deps — runs after every render to keep scroll at bottom

  // ── Welcome message on first open ──────────────────────────────────────
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      // Add the initial welcome message
      const welcome: ChatMessage = {
        id: "welcome",
        role: "bot",
        content:
          "Hi! 👋 I am your AI shopping assistant. Ask me about products, budget, or categories — I'll find the best matches for you!",
        timestamp: new Date(),
      };
      setMessages([welcome]);
    }
  }, [isOpen, messages.length]);

  // ── Send a message (user input or suggested question click) ────────────

  /**
   * Process a user message through the rule-based chatbot engine.
   * 1. Add user message to chat
   * 2. Show typing indicator for 800ms
   * 3. Run rule engine on all products
   * 4. Add bot response
   */
  function handleSend(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    setHasChatted(true);

    // Add the user's message to the conversation
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputText("");

    // Show typing indicator for 800ms (realistic bot delay)
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);

      // Run the rule-based engine to get product suggestions
      const { replyText, products: matched } = runChatbotLogic(
        trimmed,
        products,
      );

      // Add bot response to conversation
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: "bot",
        content: replyText,
        timestamp: new Date(),
        products: matched,
      };
      setMessages((prev) => [...prev, botMsg]);
    }, 800);
  }

  // Handle Enter key press in the input field
  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(inputText);
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────

  return (
    <>
      {/* ── Floating toggle button (always visible) ────────────────────── */}
      <motion.button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-elevated flex items-center justify-center transition-smooth hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        aria-label={isOpen ? "Close AI chatbot" : "Open AI chatbot"}
        data-ocid="chatbot-toggle"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        {isOpen ? (
          /* Close icon */
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        ) : (
          /* Chat bot icon */
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 8V4H8" />
            <rect width="16" height="12" x="4" y="8" rx="2" />
            <path d="M2 14h2M20 14h2M15 13v2M9 13v2" />
          </svg>
        )}
      </motion.button>

      {/* ── Chat window (animated slide-up) ──────────────────────────────── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="chatbot-window"
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 340, damping: 26 }}
            className="fixed bottom-24 right-6 z-50 w-80 sm:w-96 rounded-2xl bg-card border border-border shadow-elevated flex flex-col overflow-hidden"
            style={{ maxHeight: "75vh" }}
            aria-label="AI Shopping Assistant"
            data-ocid="chatbot-panel"
          >
            {/* ── Header bar ─────────────────────────────────────────────── */}
            <div
              className="bg-primary px-4 py-3 flex items-center justify-between flex-shrink-0"
              data-ocid="chatbot-header"
            >
              <div className="flex items-center gap-2">
                {/* Robot icon in header */}
                <div className="w-7 h-7 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-primary-foreground"
                    aria-hidden="true"
                  >
                    <rect width="16" height="12" x="4" y="8" rx="2" />
                    <path d="M2 14h2M20 14h2M15 13v2M9 13v2M12 8V4H8" />
                  </svg>
                </div>
                <div>
                  <p className="text-primary-foreground font-display font-semibold text-sm leading-none">
                    AI Shopping Assistant
                  </p>
                  <p className="text-primary-foreground/70 text-xs mt-0.5">
                    Powered by ShopSmart AI
                  </p>
                </div>
              </div>

              {/* Close button */}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-primary-foreground/70 hover:text-primary-foreground w-7 h-7 flex items-center justify-center rounded-full hover:bg-primary-foreground/10 transition-smooth"
                aria-label="Close chatbot"
                data-ocid="chatbot-close"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* ── Messages area ─────────────────────────────────────────── */}
            <div
              className="flex-1 overflow-y-auto px-3 py-3 space-y-3 bg-background"
              data-ocid="chatbot-messages"
              aria-live="polite"
            >
              {/* Render all messages */}
              {messages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
              ))}

              {/* Typing indicator while bot processes */}
              {isTyping && <TypingIndicator />}

              {/* Auto-scroll anchor */}
              <div ref={messagesEndRef} />
            </div>

            {/* ── Suggested questions (shown before first user message) ─── */}
            {!hasChatted && (
              <div
                className="px-3 py-2 bg-background border-t border-border flex-shrink-0"
                data-ocid="chatbot-suggestions"
              >
                <p className="text-xs text-muted-foreground mb-2 font-medium">
                  Try asking:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleSend(q)}
                      className="text-xs px-2.5 py-1 bg-primary/10 text-primary border border-primary/20 rounded-full hover:bg-primary/20 transition-smooth font-medium"
                      data-ocid="chatbot-suggestion-chip"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* ── Text input area ─────────────────────────────────────────── */}
            <div
              className="px-3 py-3 bg-card border-t border-border flex items-center gap-2 flex-shrink-0"
              data-ocid="chatbot-input-area"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about products, budget, category…"
                className="flex-1 text-sm bg-background border border-input rounded-xl px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-smooth"
                disabled={isTyping}
                aria-label="Type your question"
                data-ocid="chatbot-input"
              />

              {/* Send button */}
              <button
                type="button"
                onClick={() => handleSend(inputText)}
                disabled={!inputText.trim() || isTyping}
                className="w-9 h-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 transition-smooth hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed"
                aria-label="Send message"
                data-ocid="chatbot-send"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m22 2-7 20-4-9-9-4Z" />
                  <path d="M22 2 11 13" />
                </svg>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
