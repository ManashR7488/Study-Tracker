/**
 * UI-level performance configuration for LangGraph streaming
 * 
 * LangGraph handles agent-level streaming natively via StateGraph;
 * these settings optimize React rendering and user experience.
 */

export const STREAMING_CONFIG = {
  // UI update throttling (React rendering optimization)
  CHUNK_BATCH_DELAY: 100, // Throttle UI re-renders during streaming (used by useThrottledUpdate hook)
  
  // Scroll optimization (RAF-based auto-scroll)
  SCROLL_DEBOUNCE: 50, // Debounce scroll operations during streaming (used by useScrollToBottom hook)
  SCROLL_THRESHOLD: 150, // px from bottom to consider "near bottom" for auto-scroll pause
  
  // Markdown parsing optimization
  PARSE_DEFER: true, // Defer expensive parsing until streaming completes
  
  // Performance monitoring (dev mode only)
  ENABLE_PERF_MONITOR: import.meta.env.DEV, // Show performance overlay in dev mode
  
  // Tool execution display configuration
  TOOL_RESULT_PREVIEW_LENGTH: 100, // Characters to show in tool result preview
  TOOL_EXECUTION_ANIMATION_DURATION: 300, // ms for tool execution transitions
  SHOW_TOOL_TIMELINE: true, // Enable/disable timeline view
  AUTO_COLLAPSE_TOOL_RESULTS: true, // Collapse tool results after streaming completes
  THROTTLE_TOOL_UPDATES: 50, // ms to throttle tool state updates
  MAX_TOOL_RESULTS_DISPLAY: 10, // Limit displayed tool results per message
  
  // Safety limits (enforced in UI layer - Chat.jsx line 620)
  MAX_MESSAGE_LENGTH: 50000, // Truncate messages longer than 50k chars
  STREAM_TIMEOUT: 60000, // Timeout streaming after 60 seconds
};
