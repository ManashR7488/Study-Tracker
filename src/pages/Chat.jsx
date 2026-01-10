import { useState, useEffect, useRef } from 'react';
import { useAIStore } from '../store/useAIStore';
import { streamAgent } from '../agent/studyAgent';
import { Bot, Send, Plus, Trash2, Key, Eye, EyeOff, Menu, X, MessageSquare, Sparkles, Pencil, Check, ArrowDown } from 'lucide-react';
import StreamingMessage from '../components/Chat/StreamingMessage';
import useScrollToBottom from '../hooks/useScrollToBottom';
import useThrottledUpdate from '../hooks/useThrottledUpdate';
import useToolExecutionState from '../hooks/useToolExecutionState';
import PerformanceMonitor from '../components/Chat/PerformanceMonitor';
import { STREAMING_CONFIG } from '../config/streaming';

/**
 * Thread color palette configuration
 */
const THREAD_COLORS = [
  { name: 'gray', bg: 'bg-gray-50', bgActive: 'bg-gray-50/80', hover: 'hover:bg-gray-100', border: 'border-gray-200', text: 'text-gray-900' },
  { name: 'blue', bg: 'bg-blue-50', bgActive: 'bg-blue-50/80', hover: 'hover:bg-blue-100', border: 'border-blue-200', text: 'text-blue-900' },
  { name: 'indigo', bg: 'bg-indigo-50', bgActive: 'bg-indigo-50/80', hover: 'hover:bg-indigo-100', border: 'border-indigo-200', text: 'text-indigo-900' },
  { name: 'purple', bg: 'bg-purple-50', bgActive: 'bg-purple-50/80', hover: 'hover:bg-purple-100', border: 'border-purple-200', text: 'text-purple-900' },
  { name: 'pink', bg: 'bg-pink-50', bgActive: 'bg-pink-50/80', hover: 'hover:bg-pink-100', border: 'border-pink-200', text: 'text-pink-900' },
  { name: 'red', bg: 'bg-red-50', bgActive: 'bg-red-50/80', hover: 'hover:bg-red-100', border: 'border-red-200', text: 'text-red-900' },
  { name: 'orange', bg: 'bg-orange-50', bgActive: 'bg-orange-50/80', hover: 'hover:bg-orange-100', border: 'border-orange-200', text: 'text-orange-900' },
  { name: 'green', bg: 'bg-green-50', bgActive: 'bg-green-50/80', hover: 'hover:bg-green-100', border: 'border-green-200', text: 'text-green-900' },
];

/**
 * Get color classes for a thread color name
 */
function getThreadColorClasses(colorName) {
  return THREAD_COLORS.find(c => c.name === colorName) || THREAD_COLORS[0];
}

/**
 * Format timestamp to relative time
 */
function formatRelativeTime(timestamp) {
  const now = new Date();
  const date = new Date(timestamp);
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

/**
 * Format timestamp to time
 */
function formatTime(timestamp) {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/**
 * API Key Setup Modal
 */
function ApiKeyModal({ onSave }) {
  const [key, setKey] = useState('');
  const [showKey, setShowKey] = useState(false);

  const handleSave = () => {
    if (key.trim()) {
      onSave(key.trim());
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in zoom-in-95">
      <div className="w-full max-w-md bg-white/90 backdrop-blur-xl rounded-[2rem] shadow-2xl border border-white/50 overflow-hidden animate-in slide-in-from-bottom-4 ring-1 ring-black/5">
        {/* Header */}
        <div className="bg-gradient-to-r from-gray-900 to-gray-800 p-8 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
             <Key className="w-24 h-24 rotate-12" />
          </div>
          <div className="flex items-center gap-4 relative z-10">
            <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/10 shadow-inner">
              <Key className="w-6 h-6 text-lime-300" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">API Key Required</h2>
              <p className="text-sm text-gray-300 mt-1">Connect your AI assistant</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 space-y-6">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">
              Gemini API Key
            </label>
            <div className="relative group">
              <input
                type={showKey ? 'text' : 'password'}
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="Enter your key here..."
                className="w-full px-5 py-4 pr-12 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all font-medium text-gray-800 shadow-inner"
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                autoFocus
              />
              <button
                onClick={() => setShowKey(!showKey)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                {showKey ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 flex gap-3">
            <div className="p-2 bg-indigo-100 rounded-full h-fit shrink-0">
               <Sparkles className="w-4 h-4 text-indigo-600" />
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">
              Don't have an API key?{' '}
              <a
                href="https://ai.google.dev/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 hover:text-indigo-700 font-bold hover:underline"
              >
                Get one from Google AI Studio →
              </a>
            </p>
          </div>

          <button
            onClick={handleSave}
            disabled={!key.trim()}
            className="w-full bg-gray-900 text-white py-4 rounded-xl font-bold hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl active:scale-[0.98]"
          >
            Save & Continue
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Thread Item Component
 */
function ThreadItem({ thread, isActive, onSwitch, onDelete }) {
  const updateThread = useAIStore((state) => state.updateThread);
  const [showDelete, setShowDelete] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(thread.title);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const inputRef = useRef(null);
  const colorPickerRef = useRef(null);

  // Focus input when entering edit mode
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  // Sync editTitle when thread.title changes
  useEffect(() => {
    setEditTitle(thread.title);
  }, [thread.title]);

  // Close color picker on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (colorPickerRef.current && !colorPickerRef.current.contains(e.target)) {
        setShowColorPicker(false);
      }
    }
    if (showColorPicker) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showColorPicker]);

  const handleDelete = (e) => {
    e.stopPropagation();
    if (confirm(`Delete thread "${thread.title}"?`)) {
      onDelete(thread.id);
    }
  };

  const handleTitleSave = () => {
    const trimmed = editTitle.trim();
    if (trimmed && trimmed !== thread.title) {
      updateThread(thread.id, { title: trimmed });
    } else if (!trimmed) {
      // Reset to original title if empty
      setEditTitle(thread.title);
    }
    setIsEditing(false);
  };

  const handleTitleCancel = () => {
    setEditTitle(thread.title);
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleTitleSave();
    } else if (e.key === 'Escape') {
      handleTitleCancel();
    }
  };

  const handleEditClick = (e) => {
    e.stopPropagation();
    setIsEditing(true);
  };

  const handleColorClick = (e) => {
    e.stopPropagation();
    setShowColorPicker(!showColorPicker);
  };

  const handleColorSelect = (colorName, e) => {
    e.stopPropagation();
    updateThread(thread.id, { color: colorName });
    setShowColorPicker(false);
  };

  const colorClasses = getThreadColorClasses(thread.color || 'gray');

  return (
    <div
      onClick={() => !isEditing && onSwitch(thread.id)}
      onMouseEnter={() => setShowDelete(true)}
      onMouseLeave={() => setShowDelete(false)}
      className={`group relative p-4 rounded-2xl cursor-pointer transition-colors duration-200 border ${
        isActive
          ? `${colorClasses.bgActive} ${colorClasses.border} shadow-sm`
          : `${colorClasses.bg}/30 border-transparent ${colorClasses.hover} hover:border-gray-100`
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0 flex items-start gap-2">
          {/* Color Indicator */}
          <div className="relative" ref={colorPickerRef}>
            <button
              onClick={handleColorClick}
              className={`mt-0.5 w-4 h-4 rounded-full ${colorClasses.bg} ${colorClasses.border} border-2 hover:scale-110 active:scale-95 transition-transform shadow-sm`}
              title="Change color"
            />
            {/* Color Picker Dropdown */}
            {showColorPicker && (
              <div className="absolute top-6 left-0 z-50 bg-white rounded-xl shadow-2xl border border-gray-200 p-3 min-w-[160px] animate-in slide-in-from-top-2">
                <div className="grid grid-cols-4 gap-2">
                  {THREAD_COLORS.map((color) => (
                    <button
                      key={color.name}
                      onClick={(e) => handleColorSelect(color.name, e)}
                      className={`relative w-8 h-8 rounded-lg ${color.bg} ${color.border} border-2 hover:scale-110 active:scale-95 transition-transform flex items-center justify-center`}
                      title={color.name}
                    >
                      {thread.color === color.name && (
                        <Check className="w-4 h-4 text-gray-700" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            {/* Title - Edit or View Mode */}
            {isEditing ? (
              <input
                ref={inputRef}
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value.slice(0, 50))}
                onBlur={handleTitleSave}
                onKeyDown={handleKeyDown}
                onClick={(e) => e.stopPropagation()}
                className="w-full font-semibold text-sm mb-1 px-2 py-1 bg-white border border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                maxLength={50}
              />
            ) : (
              <div className="flex items-center gap-2 group/title">
                <h3
                  onDoubleClick={handleEditClick}
                  className={`font-semibold text-sm truncate mb-1 ${isActive ? colorClasses.text : `${colorClasses.text} opacity-60`}`}
                >
                  {thread.title}
                </h3>
                <button
                  onClick={handleEditClick}
                  className="opacity-0 group-hover/title:opacity-100 p-1 text-gray-400 hover:text-indigo-600 rounded transition-opacity"
                  title="Edit title"
                >
                  <Pencil className="w-3 h-3" />
                </button>
              </div>
            )}
            <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wide">
              {thread.lastMessageAt
                ? formatRelativeTime(thread.lastMessageAt)
                : formatRelativeTime(thread.createdAt)}
            </p>
          </div>
        </div>
        {showDelete && !isEditing && (
          <button
            onClick={handleDelete}
            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Thread Sidebar Component
 */
function ThreadSidebar({ isOpen, onClose }) {
  const { threads, currentThreadId, newThread, switchThread, deleteThread, getRecentThreads } =
    useAIStore();

  const recentThreads = getRecentThreads(20);

  const handleNewThread = () => {
    newThread();
    onClose?.();
  };

  const handleSwitch = (id) => {
    switchThread(id);
    onClose?.();
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed md:static inset-y-0 left-0 z-50 w-80 bg-white/50 backdrop-blur-xl border-r border-white/40 flex flex-col transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Header */}
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-200">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Studdy AI</h1>
                <p className="text-xs text-gray-500 font-medium">Assistant</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="md:hidden p-2 text-gray-400 hover:text-gray-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <button
            onClick={handleNewThread}
            className="w-full bg-white border border-indigo-100 text-indigo-600 py-3 rounded-xl font-bold hover:bg-indigo-50 transition-all shadow-sm hover:shadow active:scale-[0.98] flex items-center justify-center gap-2 group"
          >
            <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
            New Chat
          </button>
        </div>

        {/* Thread List */}
        <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-1 custom-scrollbar">
          <div className="px-2 pb-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
            Recent
          </div>
          {recentThreads.length === 0 ? (
            <div className="text-center py-12 px-4 opacity-50">
              <MessageSquare className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-xs text-gray-400 font-medium">
                No history yet
              </p>
            </div>
          ) : (
            recentThreads.map((thread) => (
              <ThreadItem
                key={thread.id}
                thread={thread}
                isActive={thread.id === currentThreadId}
                onSwitch={handleSwitch}
                onDelete={deleteThread}
              />
            ))
          )}
        </div>
      </div>
    </>
  );
}

/**
 * Message Bubble Component
 */
function MessageBubble({ 
  message, 
  isStreaming = false, 
  streamingContent = null,
  activeToolCalls = [],
  completedTools = []
}) {
  const isUser = message.role === 'user';
  
  // Use streamingContent during active streaming, otherwise use message.content
  const displayContent = streamingContent || message.content;

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-4 duration-500`}>
      <div
        className={`max-w-[85%] md:max-w-[70%] rounded-2xl px-5 py-3.5 shadow-sm ${
          isUser
            ? 'bg-gray-900 text-white rounded-tr-sm'
            : 'bg-white/80 backdrop-blur-md text-gray-800 border border-white/50 rounded-tl-sm'
        }`}
      >
        {!isUser && (
          <div className="flex items-center gap-2 mb-2 pb-2 border-b border-gray-100/50">
            <div className="p-1 bg-indigo-100 rounded-lg">
                <Sparkles className="w-3 h-3 text-indigo-600" />
            </div>
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">AI Assistant</span>
          </div>
        )}
        
        {isUser ? (
          <p className="whitespace-pre-wrap break-words leading-relaxed text-sm md:text-base">{displayContent}</p>
        ) : (
          <StreamingMessage 
            content={displayContent} 
            isStreaming={isStreaming}
            activeToolCalls={activeToolCalls}
            completedTools={completedTools}
            showToolExecution={true}
          />
        )}
        
        <div className={`flex items-center gap-1 mt-2 text-[10px] font-medium opacity-60 ${isUser ? 'justify-end text-white' : 'text-gray-500'}`}>
          {formatTime(message.timestamp)}
        </div>
      </div>
    </div>
  );
}

/**
 * Typing Indicator Component
 */
function TypingIndicator() {
  return (
    <div className="flex justify-start animate-in slide-in-from-bottom-2">
      <div className="bg-white/60 backdrop-blur-md border border-white/40 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
        <div className="flex items-center gap-2">
          <Bot className="w-4 h-4 text-indigo-500" />
          <div className="flex gap-1">
            <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Chat Area Component
 */
function ChatArea() {
  const {
    getThreadMessages,
    addMessage,
    updateMessage,
    setLoading,
    isLoading,
    apiKey,
    currentThreadId,
  } = useAIStore();

  const [inputValue, setInputValue] = useState('');
  const [streamingContent, setStreamingContent] = useState('');
  const [streamingMessageId, setStreamingMessageId] = useState(null);
  const [chunkCount, setChunkCount] = useState(0);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const textareaRef = useRef(null);

  // Tool execution state management
  const {
    activeToolCalls,
    completedTools,
    addToolCalls,
    completeToolCall,
    clearToolState,
    getToolSummary
  } = useToolExecutionState();

  const messages = getThreadMessages();

  // Throttle streaming updates to reduce re-renders
  const throttledStreamingContent = useThrottledUpdate(streamingContent, STREAMING_CONFIG.CHUNK_BATCH_DELAY);

  // RAF-based scroll optimization - FIXED: enable during streaming and when messages exist
  const { scrollRef, forceScroll, isNearBottom } = useScrollToBottom(
    [messages.length, throttledStreamingContent, isLoading],
    true // Always enabled, hook handles logic internally
  );

  // Track scroll button visibility
  useEffect(() => {
    // Only poll when streaming is active
    if (!isLoading) {
      setShowScrollButton(false);
      return;
    }

    const checkScrollPosition = () => {
      if (isLoading && !isNearBottom()) {
        setShowScrollButton(true);
      } else {
        setShowScrollButton(false);
      }
    };

    const interval = setInterval(checkScrollPosition, 200);
    return () => clearInterval(interval);
  }, [isLoading, isNearBottom]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [inputValue]);

  /**
   * Handle sending a message and streaming the response
   * Consumes LangGraph's native [messageChunk, metadata] tuples.
   * No manual batching—LangGraph handles all streaming logic.
   * UI throttling via useThrottledUpdate is separate from agent streaming.
   */
  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage = inputValue.trim();
    console.log('📤 Sending message:', `"${userMessage.slice(0, 50)}${userMessage.length > 50 ? '...' : ''}"`);
    
    setInputValue('');
    
    // Add user message
    addMessage('user', userMessage);
    
    // Capture conversation history before adding assistant placeholder
    const history = getThreadMessages();
    console.log('📊 History size:', history.length, 'messages');
    
    setLoading(true);

    // Add empty assistant message placeholder for UI
    const assistantMsgId = addMessage('assistant', '');

    const maskedKey = apiKey ? `${apiKey.slice(0, 8)}...${apiKey.slice(-4)}` : 'Missing';
    console.log('🔑 API Key:', maskedKey);

    try {
      let buffer = '';
      let chunkCounter = 0;
      const startTime = Date.now();
      
      setStreamingMessageId(assistantMsgId);
      
      // Consuming LangGraph's native [messageChunk, metadata] tuples.
      // UI throttling via useThrottledUpdate is separate from agent streaming.
      // Pass pre-placeholder history so last message is the user prompt
      for await (const [messageChunk, metadata] of streamAgent(history, apiKey)) {
        
        console.log("--------------->  msg chunk", messageChunk, "metadata", metadata);
        
        // Handle different message types based on metadata
        const messageType = metadata?.messageType;
        
        if (messageType === 'tool_call') {
          // Tool calls detected - update active tool calls
          const toolCalls = metadata.toolCalls || messageChunk.tool_calls || [];
          if (toolCalls.length > 0) {
            addToolCalls(toolCalls);
            console.log(`\u2699\ufe0f UI: Added ${toolCalls.length} tool call(s)`);
          }
          continue;
        }
        
        if (messageType === 'tool_result') {
          // Tool result received - complete the tool call
          const toolCallId = metadata.toolCallId;
          const toolOutput = metadata.toolOutput || messageChunk.content;
          if (toolCallId) {
            completeToolCall(toolCallId, toolOutput);
            console.log(`\u2705 UI: Tool result received for ${toolCallId}`);
          }
          continue;
        }
        
        // Regular content streaming (messageType === 'content')
        const rawContent = messageChunk?.content;
        if (!rawContent) continue;
        
        // Normalize content to string (handle arrays, objects, etc.)
        let chunk;
        if (Array.isArray(rawContent)) {
          // If content is an array, map to text/string values and join
          chunk = rawContent.map(part => {
            if (typeof part === 'string') return part;
            if (typeof part === 'object' && part !== null) {
              return part.text || part.content || String(part);
            }
            return String(part);
          }).join('');
        } else if (typeof rawContent === 'string') {
          chunk = rawContent;
        } else {
          // Coerce other types to string
          chunk = String(rawContent);
        }
        
        if (!chunk) continue;
        
        chunkCounter++;
        buffer += chunk;
        
        // Log metadata on first chunk for debugging
        if (chunkCounter === 1 && metadata) {
          console.log('🏷️ Stream metadata:', {
            langgraph_step: metadata.langgraph_step,
            langgraph_node: metadata.langgraph_node,
          });
        }
        
        // Update local state (doesn't trigger store subscribers)
        setStreamingContent(buffer);
        setChunkCount(chunkCounter);
        
        if (chunkCounter <= 5 || chunkCounter % 10 === 0) {
          console.log(`📦 Chunk ${chunkCounter}: "${chunk.slice(0, 30)}${chunk.length > 30 ? '...' : ''}"`);
        }
        
        // Truncate if exceeds max length
        if (buffer.length > STREAMING_CONFIG.MAX_MESSAGE_LENGTH) {
          buffer = buffer.slice(0, STREAMING_CONFIG.MAX_MESSAGE_LENGTH) + '\n\n...(message truncated, too long)';
          break;
        }
      }
      
      // Single store update after streaming completes
      updateMessage(assistantMsgId, buffer);
      
      const totalTime = ((Date.now() - startTime) / 1000).toFixed(2);
      const toolSummary = getToolSummary();
      console.log(`\u2705 Streaming complete: ${chunkCounter} chunks, ${buffer.length} chars, ${totalTime}s`);
      console.log(`\ud83d\udd27 Tool usage: ${toolSummary.totalCalls} calls, ${toolSummary.completedCalls} completed`);
    } catch (error) {
      console.error('❌ Chat error:', error.message);
      
      // Parse error type for better UI feedback
      let errorIcon = '❌';
      if (error.message?.includes('API key')) {
        errorIcon = '🔑';
      } else if (error.message?.includes('quota') || error.message?.includes('rate limit')) {
        errorIcon = '⏱️';
      } else if (error.message?.includes('network')) {
        errorIcon = '🌐';
      }
      
      updateMessage(
        assistantMsgId,
        `${errorIcon} Error: ${error.message}\n\nPlease check your API key and try again.`
      );
    } finally {
      setLoading(false);
      setStreamingContent('');
      setStreamingMessageId(null);
      setChunkCount(0);
      clearToolState(); // Clear tool execution state
      // Force scroll to bottom after streaming completes
      setTimeout(() => forceScroll(), 100);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!currentThreadId) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center max-w-md">
          <div className="p-6 bg-white rounded-[2rem] w-24 h-24 mx-auto mb-6 flex items-center justify-center shadow-lg shadow-indigo-100 ring-4 ring-white/50">
            <Sparkles className="w-10 h-10 text-indigo-500" />
          </div>
          <h2 className="text-2xl font-extrabold text-gray-900 mb-3 tracking-tight">
            How can I help you today?
          </h2>
          <p className="text-gray-500 mb-8 leading-relaxed font-medium">
            I'm your personal study assistant. I can help create study plans, break down complex topics, or just chat about your goals.
          </p>
          <div className="grid grid-cols-2 gap-3 text-left">
            {['Create a study plan', 'Explain a topic', 'Analyze my syllabus', 'Quiz me'].map((suggestion, i) => (
                <div key={i} className="p-3 bg-white/60 hover:bg-white rounded-xl border border-white/50 shadow-sm text-sm font-semibold text-gray-600 cursor-pointer transition-all hover:scale-105 active:scale-95">
                    {suggestion}
                </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full relative">
      {/* Performance Monitor (dev only) */}
      {STREAMING_CONFIG.ENABLE_PERF_MONITOR && (
        <PerformanceMonitor 
          messageCount={messages.length}
          isStreaming={isLoading}
          chunkCount={chunkCount}
        />
      )}
      
      {/* Messages Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 custom-scrollbar pb-32">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center max-w-sm">
              <div className="p-4 bg-white/50 backdrop-blur-sm rounded-2xl border border-white/50 shadow-sm inline-flex mb-4">
                <Bot className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                Say hello! 👋
              </h3>
              <p className="text-sm text-gray-500 font-medium">
                I'm ready to help you ace your studies.
              </p>
            </div>
          </div>
        ) : (
          <>
            {messages.map((message, index) => (
              <MessageBubble 
                key={message.id} 
                message={message} 
                isStreaming={isLoading && index === messages.length - 1}
                streamingContent={message.id === streamingMessageId ? throttledStreamingContent : null}
                activeToolCalls={message.id === streamingMessageId ? activeToolCalls : []}
                completedTools={message.id === streamingMessageId ? completedTools : []}
              />
            ))}
            {isLoading && <TypingIndicator />}
          </>
        )}
      </div>

      {/* Floating Scroll to Bottom Button */}
      {showScrollButton && (
        <button
          onClick={forceScroll}
          className="fixed bottom-32 right-8 p-3 bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 active:scale-95 transition-all z-40 animate-bounce"
          title="Scroll to bottom"
        >
          <ArrowDown className="w-5 h-5" />
        </button>
      )}

      {/* Input Area - Floating */}
      <div className="bottom-6 left-4 right-4 md:left-8 md:right-8">
        <div className="max-w-4xl mx-auto rounded-[1.5rem] bg-white/80 backdrop-blur-xl shadow-xl shadow-indigo-900/5 ring-1 ring-white/50 p-2 flex items-end gap-2">
          <textarea
            ref={textareaRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything..."
            className="flex-1 outline-none px-6 py-4 bg-transparent border-none focus:ring-0 resize-none min-h-[56px] max-h-[160px] text-gray-800 placeholder:text-gray-400 font-medium"
            rows={1}
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={!inputValue.trim() || isLoading}
            className="p-3 bg-gray-900 text-lime-300 rounded-full hover:bg-black disabled:bg-gray-200 disabled:text-gray-400 transition-all flex-shrink-0 shadow-lg mb-1 mr-1 hover:scale-105 active:scale-95"
          >
            <Send className="w-5 h-5 fill-current" />
          </button>
        </div>
        <p className="text-[10px] text-gray-400 font-bold text-center mt-3 uppercase tracking-widest opacity-60">
          AI can make mistakes. Check important info.
        </p>
      </div>
    </div>
  );
}

/**
 * Main Chat Page Component
 */
export default function Chat() {
  const { apiKey, setApiKey } = useAIStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Show API key modal if not set
  if (!apiKey) {
    return <ApiKeyModal onSave={setApiKey} />;
  }

  return (
    <div className="h-[calc(100vh-6rem)] flex overflow-hidden bg-gradient-to-br from-[#E2F5D5] via-[#E8EFFC] to-[#F5F3FF] rounded-[2.5rem] shadow-xl ring-1 ring-black/5 w-full max-w-[98%] mx-auto relative">
      {/* Thread Sidebar */}
      <ThreadSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-white/30 backdrop-blur-sm relative">
        {/* Mobile Header */}
        <div className="md:hidden flex items-center gap-3 p-4 bg-white/50 backdrop-blur-md border-b border-white/20 z-10">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 text-gray-600 hover:bg-white/50 rounded-xl"
          >
            <Menu className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-bold text-gray-900">Assistant</h1>
        </div>

        <ChatArea />
      </div>
    </div>
  );
}
