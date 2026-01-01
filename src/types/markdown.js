/**
 * Type definitions for markdown parsing
 */

/**
 * @typedef {Object} ParsedSection
 * @property {'heading'|'paragraph'|'list'|'code'|'tool'} type
 * @property {string} content - Raw text content
 * @property {number} [level] - Heading level (1-6)
 * @property {string} [language] - Code block language
 * @property {string[]} [items] - List items
 * @property {boolean} [ordered] - Whether list is ordered
 */

/**
 * @typedef {Object} ToolExecution
 * @property {string} toolName - Tool name (e.g., 'explainTopic')
 * @property {string} status - 'executing' | 'success' | 'error'
 * @property {Object} [result] - Parsed tool result
 */

/**
 * @typedef {Object} ParsedMarkdown
 * @property {ToolExecution[]} toolExecutions - Detected tool calls
 * @property {ParsedSection[]} sections - Content sections
 * @property {Object} metadata - Extracted metadata (topic, subject, module)
 * @property {string} [metadata.topic] - Topic name
 * @property {string} [metadata.subject] - Subject/course name
 * @property {string} [metadata.module] - Module/chapter name
 * @property {boolean} [metadata.completed] - Topic completion status
 * @property {string} [metadata.context] - Topic context description
 * @property {Object} [cta] - Call-to-action metadata
 * @property {string} [cta.type] - CTA type (e.g., 'practice', 'review', 'explain')
 * @property {string} [cta.text] - CTA display text
 * @property {string} [cta.action] - CTA action identifier
 * @property {string} rawMarkdown - Original markdown text
 */

export {};
