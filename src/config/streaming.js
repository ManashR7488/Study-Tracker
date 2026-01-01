/**
 * Streaming performance configuration
 * Centralized settings for throttling, batching, and optimization
 */

export const STREAMING_CONFIG = {
  // UI update throttling
  CHUNK_BATCH_DELAY: 100, // ms between UI updates during streaming
  
  // Scroll optimization
  SCROLL_DEBOUNCE: 50, // ms between scroll calls - reduced to match CHUNK_BATCH_DELAY for smooth streaming scroll
  SCROLL_THRESHOLD: 150, // px from bottom to consider "near bottom" for auto-scroll pause
  
  // Markdown parsing
  PARSE_DEFER: true, // Defer expensive parsing until streaming completes
  
  // Chunk batching
  MAX_CHUNKS_PER_RENDER: 5, // Batch multiple LLM chunks before yielding
  
  // Performance monitoring
  ENABLE_PERF_MONITOR: import.meta.env.DEV, // Show performance overlay in dev mode
  
  // Safety limits
  MAX_MESSAGE_LENGTH: 50000, // Truncate messages longer than 50k chars
  STREAM_TIMEOUT: 60000, // Timeout streaming after 60 seconds
};
