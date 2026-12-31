/**
 * Public configuration surface for Acolyte.
 *
 * All fields are optional with sensible defaults — the minimum useful
 * call is `mount({})` (defaults to Ollama at localhost, teacher persona,
 * auto-RAG over the page DOM).
 *
 * Design principle: every config knob has a default that produces a
 * "works on first run" experience. The user only sets what they want
 * to override.
 */

/* ───── LLM provider ───── */

export interface AnthropicConfig {
  provider: 'anthropic';
  apiKey: string;
  model?: string;            // default: 'claude-sonnet-4-7'
  baseUrl?: string;          // default: 'https://api.anthropic.com'
  headers?: Record<string, string>;
  maxTokens?: number;        // auto-sized per model if unset
}

export interface OpenAIConfig {
  provider: 'openai';
  apiKey: string;
  model?: string;            // default: 'gpt-5-mini'
  baseUrl?: string;          // default: 'https://api.openai.com/v1'
  headers?: Record<string, string>;
  maxTokens?: number;
}

export interface OllamaConfig {
  provider: 'ollama';
  host?: string;             // default: 'http://localhost:11434'
  model?: string;            // auto-picks first available if unset
  headers?: Record<string, string>;
}

export interface OpenAICompatibleConfig {
  /**
   * Any OpenAI /v1/chat/completions-compatible endpoint. Use this for
   * proxies / aggregators / self-hosted servers: LiteLLM, OpenRouter,
   * Anyscale, Together, Groq, vLLM, llama.cpp, etc.
   */
  provider: 'openai-compatible';
  baseUrl: string;
  model: string;
  apiKey?: string;
  headers?: Record<string, string>;
  maxTokens?: number;
}

export type LLMConfig =
  | AnthropicConfig
  | OpenAIConfig
  | OllamaConfig
  | OpenAICompatibleConfig;

/* ───── Persona ───── */

export type BuiltInPersona = 'teacher' | 'docs' | 'business' | 'bare';

export interface CustomPersona {
  /** The opening sentence describing who the assistant is. */
  role: string;
  /** Personality dial. */
  tone?: 'warm' | 'professional' | 'concise' | 'playful' | 'academic';
  /**
   * 'commentary' — TTS describes what the screen shows (default for teacher).
   * 'verbatim'   — TTS reads the answer (kept similar to text).
   * 'off'        — no SPEAK block; voice-out disabled for this persona.
   */
  speakStyle?: 'commentary' | 'verbatim' | 'off';
  /**
   * 'strict'      — refuses to answer outside the supplied RAG/context.
   * 'permissive'  — answers from world knowledge when RAG misses.
   */
  grounding?: 'strict' | 'permissive';
  /** Behaviour on out-of-scope questions. */
  refusalPolicy?: 'redirect' | 'apologize' | 'answer';
  /** First message the assistant shows when the chat opens. */
  greeting?: string;
  /**
   * Explicit ordered list of prompt-block IDs to include after the `role`.
   * When omitted, the widget picks a sensible default from speakStyle +
   * grounding (see `src/prompts/blocks.ts → defaultBlocksFor`).
   * This is how a domain customizes the system prompt without code changes —
   * swap blocks in/out, or add custom blocks via the plugin system.
   */
  promptBlocks?: string[];
  /** Extra text appended to the system prompt (after all blocks). */
  extras?: string;
}

/* ───── RAG ───── */

export interface RAGContent {
  id: string;
  title: string;
  text: string;
  meta?: Record<string, unknown>;
}

export interface RAGConfig {
  enabled?: boolean;                 // default: true
  /** Mode 1: auto-scan the DOM. */
  auto?: boolean;                    // default: true
  /** Mode 2: explicit selector for the root container to scan. */
  selector?: string;
  /** Mode 3: provide content directly — overrides DOM scanning. */
  sections?: RAGContent[];
  /** Mode 4: fetch a sidecar JSON at mount time. */
  sourceUrl?: string;
  /** Minimum characters to treat a chunk as a passage. Default 80. */
  minPassageLength?: number;
  /** Max number of passages to retrieve per query. Default 5. */
  topK?: number;
  /** Cosine / BM25 score floor under which hits are dropped. Default 0. */
  scoreFloor?: number;
  /**
   * Whether to display source-citation cards under each assistant answer
   * (the 📚 sources footer). Default true.
   */
  showSourceCards?: boolean;
  /**
   * How the sources footer renders — the "strategy for driving sources":
   *   'cards'  — numbered jump-cards with snippet (default)
   *   'list'   — full-width title+origin buttons
   *   'pills'  — compact chip/pill row
   *   'inline' — numbered [1][2] citation buttons with hover title
   * All render each source as a clickable button that navigates to its page.
   */
  sourcesStyle?: 'cards' | 'list' | 'pills' | 'inline';
  /** Auto-expand the sources footer instead of collapsing it. Default false. */
  sourcesAutoOpen?: boolean;
  /**
   * Where a clicked source that lives on another page opens:
   *   'page'     — in this page, replacing it (default; right for a website)
   *   'external' — in the user's browser (a new tab), never in this page. Use it
   *                when the widget runs in an embedded view with no way back,
   *                such as a VS Code webview or an Electron panel.
   * A host that cancels the `acolyte:navigate` event handles the click itself
   * in both modes.
   */
  sourceLinks?: 'page' | 'external';
  /**
   * Whether to include passages from OTHER pages of the same site in the
   * retrieval (via the crossPageRAG plugin). For learning / docs sites
   * this is useful — for business / customer-facing chat where you don't
   * want the agent linking the user away, leave this off.
   * Default false (opt-in).
   */
  crossPageReferences?: boolean;
}

/* ───── Tools ───── */

export interface ToolsConfig {
  /** Direct Gemini grounded research. Needs Google AI Studio key. */
  geminiResearch?: { apiKey?: string; model?: string };
  /** Context7 library docs. No key required. */
  context7?: { enabled?: boolean };
  /** Deep Gemini analysis. */
  deepAnalysis?: { apiKey?: string; model?: string };
  /**
   * Catalog knowledge-graph lookup. Point `dataUrl` at a static JSON graph
   * ({nodes:[{id,type,label,...}], edges:[{from,rel,to}]}) served same-origin;
   * the model can then call the `catalog_lookup` tool to answer precise
   * "which item does X / how do they combine" questions fully client-side —
   * no backend. `label` names the catalog in the tool description (e.g. "pack").
   */
  catalogLookup?: { dataUrl: string; label?: string };
  /** Verbose tool drill-downs (auto-expand). */
  verbose?: boolean;
}

/* ───── UI ───── */

export interface UIConfig {
  /** CSS color string for the accent. Defaults to inheriting host page tokens. */
  accent?: string;
  /** Which side of the viewport the panel slides in from. */
  position?: 'right' | 'left';
  /** Keyboard shortcut to toggle. Default: 'mod+k' (cmd/ctrl + K). */
  keyboardShortcut?: string;
  /** Auto-mount the FAB on init. False = caller controls mounting. */
  autoMount?: boolean;
  /** Floating-action-button icon (emoji or short text). */
  fabIcon?: string;
  /** Where to inject the FAB + panel. Default 'body'. */
  targetSelector?: string;
  /** Initial panel width. */
  defaultWidth?: 'narrow' | 'wide' | 'full';
  /**
   * How the panel occupies the page.
   *
   * 'overlay' (default) — a fixed drawer floating above the host page. Correct
   *   when Acolyte is a companion to someone else's content.
   * 'inline' — the panel is a normal flow/flex child of `targetSelector`, with
   *   no fixed positioning, no viewport pinning, no drop shadow and no FAB.
   *   Use when Acolyte IS the page (a dedicated chat screen). Without this a
   *   host has to undo `position: fixed` with `!important` overrides, which
   *   breaks every time the widget's own layout changes.
   */
  layout?: 'overlay' | 'inline';
  /**
   * Theme tokens, applied as CSS custom properties on the panel.
   *
   * Keys may be given with or without the `--acolyte-` prefix — `accent`,
   * `--acolyte-accent` and `--a-accent` all reach the same variable. Everything
   * the stylesheet paints is tokenised (see styles.css), so a host can reskin
   * the widget completely from config:
   *
   *   theme: { bg: '#faf8f5', fg: '#1a1a1a', accent: '#1e3a5f',
   *            border: '#e5e0d8', radius: '10px', font: "'Inter', sans-serif" }
   *
   * Prefer this over host CSS overrides: it survives internal class renames.
   */
  theme?: Record<string, string>;
  /**
   * Max width of the message column and composer, e.g. '760px'. Long lines are
   * hard to read edge-to-edge, which only shows up once the panel goes full
   * width. Ignored when unset.
   */
  contentWidth?: string;
  /** Whether to inject the bundled stylesheet at mount time. Default true. */
  autoInjectCss?: boolean;
  /**
   * Optional branded topbar rendered above Acolyte's own header inside the
   * chat panel. Useful for full-screen / mobile contexts where the visitor
   * loses sight of the host site's chrome. Configurable per deployment.
   *
   * Visibility:
   *   - 'mobile' (default) → only shows when the panel goes fullscreen
   *     (≤640px viewport). Desktop side-panel keeps the existing header
   *     because the host topbar is still visible behind it.
   *   - 'always' → render at all viewport widths.
   *   - 'never' → off entirely (same as omitting the topbar field).
   *
   * `html` takes precedence over `label` when both are set. Use `html`
   * for a logo SVG + custom layout; use `label` for a quick text strip.
   */
  topbar?: {
    label?: string;        // e.g. '● TwiceData · Assistant'
    html?: string;         // raw HTML — overrides label
    visibility?: 'mobile' | 'always' | 'never';
    bg?: string;           // background color CSS value
    color?: string;        // text color CSS value
  };
}

/* ───── Voice ───── */

export interface VoiceConfig {
  enabled?: boolean;                   // default: true
  autoSpeak?: boolean;                 // default: false
  accent?: 'en-GB' | 'en-US' | 'en-AU' | 'en-IN' | string;   // default 'en-GB'
  gender?: 'male' | 'female';          // default 'male'
  rate?: number;                       // 0.5 .. 2.0, default 1.0
  /** Override the auto-picker with a specific OS voice name. */
  voiceName?: string;
  /**
   * Which TTS engine to use:
   *  - 'webspeech' (default): SpeechSynthesis API, OS-shipped voices, 0 KB,
   *      quality varies by OS.
   *  - 'kokoro':   In-browser Kokoro neural TTS via @huggingface/transformers.
   *      ~80 MB model download on first use (cached forever), excellent
   *      natural prosody, no API key, fully offline after load.
   *      Falls back to webspeech if WebGPU is unavailable.
   *  - 'auto':     Try kokoro if WebGPU is detected, else webspeech.
   */
  engine?: 'webspeech' | 'kokoro' | 'auto';
  /** Kokoro-specific voice id. Ignored if engine !== 'kokoro'. */
  kokoroVoice?: string;
}

/* ───── Storage ───── */

export interface StorageConfig {
  /** IndexedDB database name. Use a unique value if multiple Acolyte
   *  instances might run side-by-side. Default 'acolyte-chat'. */
  dbName?: string;
  cacheEnabled?: boolean;
  historyEnabled?: boolean;
  memoryEnabled?: boolean;
  /**
   * Time-to-live in milliseconds for cached entries. 0 = never expire.
   * Default 0.
   */
  cacheTTLMs?: number;
}

/* ───── Top-level config ───── */

// Forward-declare for the optional plugins array. The runtime contract
// is defined in src/plugin.ts; we import-type-only here to avoid a cycle.
import type { AcolytePlugin } from './plugin.js';

/* ───── Manifest (available / defaults / locked) ───── */

export interface ManifestProviderOption {
  id: 'ollama' | 'openai' | 'anthropic' | 'openai-compatible' | string;
  label: string;
  host?: string;
  baseUrl?: string;
  /** Explicit list of model ids the user can pick. */
  models?: string[] | 'auto';
}

export interface ManifestPersonaOption {
  id: BuiltInPersona | string;
  label: string;
  /** Optional inline persona definition (overrides built-in if id collides). */
  persona?: CustomPersona;
}

export interface AcolyteManifest {
  /**
   * Optional manifest layer. When this is present in `acolyte.yaml/json`,
   * the widget surfaces the listed options in its Settings panel
   * (provider dropdown, model dropdown, persona dropdown). Anything NOT
   * listed here is hidden from the user.
   *
   * If the manifest is omitted, ALL built-in providers/personas/features
   * are exposed (backwards-compatible with the bare config format).
   */
  available?: {
    providers?: ManifestProviderOption[];
    personas?: ManifestPersonaOption[];
    features?: {
      voice?: boolean;
      voiceInput?: boolean;
      voiceOutput?: boolean;
      rag?: boolean;
      crossPageRAG?: boolean;
      tools?: boolean;
      history?: boolean;
      crossSessionMemory?: boolean;
      settingsPanel?: boolean;
      skinSelector?: boolean;
    };
  };
  /**
   * Settings paths the deployer wants to prevent end-users from changing.
   * Path syntax: `llm.provider`, `storage.dbName`, `voice.engine`, etc.
   * The settings panel will render these as read-only.
   */
  locked?: string[];
}

export interface AcolyteConfig extends AcolyteManifest {
  /** Required at mount time. Manifest configs that omit it get a default
   *  filled in by splitManifest(). */
  llm: LLMConfig;
  /** Built-in shorthand or a custom persona object. */
  persona?: BuiltInPersona | CustomPersona;
  rag?: RAGConfig;
  tools?: ToolsConfig;
  ui?: UIConfig;
  voice?: VoiceConfig;
  storage?: StorageConfig;
  /** Optional plugins — see src/plugin.ts for the AcolytePlugin shape. */
  plugins?: AcolytePlugin[];
  /**
   * Optional: URL that returns a JSON object of API keys. Acolyte fetches
   * it at mount time and merges keys into `llm.apiKey` + tool configs only
   * if those slots are empty (user-typed values always win). Keep keys out
   * of the page and out of git this way.
   *
   * Expected response shape:
   *   { openaiKey?: string, anthropicKey?: string, geminiKey?: string, tavilyKey?: string }
   */
  keysEndpoint?: string;
}

/* ───── Public API ───── */

export interface AcolyteHandle {
  /** Open the chat panel. */
  open(): void;
  /** Close the chat panel. */
  close(): void;
  /** Toggle open/close. */
  toggle(): void;
  /** Send a message programmatically. */
  send(message: string): Promise<void>;
  /** Swap the persona at runtime. */
  setPersona(persona: BuiltInPersona | CustomPersona): void;
  /** Update any subset of the config in place. */
  configure(patch: Partial<AcolyteConfig>): void;
  /** Remove the widget from the DOM and clear listeners. */
  unmount(): void;
  /**
   * Conversation history.
   *
   * The widget already persists every exchange to IndexedDB and shows it in its
   * own history panel — but a host embedding acolyte as a full page usually
   * wants that list in ITS chrome (a sidebar, a thread rail) instead. Without
   * this the only options were to reach into acolyte's private IndexedDB, or to
   * keep a parallel store that drifts from the real conversation. Both are
   * worse than exposing what already exists.
   */
  history: {
    /** Newest first. Empty when storage.historyEnabled is false. */
    list(limit?: number): Promise<ConversationSummary[]>;
    /** Load a conversation back into the panel. */
    open(id: number): Promise<void>;
    /** Delete one conversation. */
    remove(id: number): Promise<void>;
    /** Start a fresh conversation, leaving the stored ones alone. */
    start(): void;
    /** id of the conversation being added to, or null before the first reply. */
    currentId(): number | null;
    /**
     * Fires whenever the stored set changes — new conversation, a reply
     * appended, a load, a delete. Returns an unsubscribe function. A host
     * sidebar should re-render on this rather than poll.
     */
    onChange(cb: () => void): () => void;
  };
}

/** One row in the history list. */
export interface ConversationSummary {
  id: number;
  title: string;
  updatedAt: number;
  model?: string;
  provider?: string;
  messageCount?: number;
}
