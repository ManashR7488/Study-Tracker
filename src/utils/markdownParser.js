import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import { visit } from 'unist-util-visit';

/**
 * Parse LLM markdown into structured object
 * @param {string} markdown - Raw markdown text
 * @returns {import('../types/markdown').ParsedMarkdown}
 */
export function parseLLMMarkdown(markdown) {
  const parsed = {
    toolExecutions: [],
    sections: [],
    metadata: {},
    rawMarkdown: markdown,
  };

  // Extract tool execution markers (⚙️Executing: or 🔧Executing: toolName...)
  const toolRegex = /[⚙️🔧]Executing:\s*([a-zA-Z]+)/g;
  let match;
  while ((match = toolRegex.exec(markdown)) !== null) {
    parsed.toolExecutions.push({
      toolName: match[1],
      status: 'executing',
    });
  }

  // Extract [object Object] and replace with placeholder
  const cleanedMarkdown = markdown.replace(/\[object Object\]/g, '');

  // Parse markdown AST
  const tree = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .parse(cleanedMarkdown);

  // Traverse AST and extract sections
  visit(tree, (node) => {
    if (node.type === 'heading') {
      parsed.sections.push({
        type: 'heading',
        level: node.depth,
        content: extractText(node),
      });
    } else if (node.type === 'paragraph') {
      const text = extractText(node);
      if (text.trim()) {
        parsed.sections.push({
          type: 'paragraph',
          content: text,
        });
      }
    } else if (node.type === 'list') {
      const items = node.children.map(item => extractText(item));
      parsed.sections.push({
        type: 'list',
        items,
        ordered: node.ordered,
      });
    } else if (node.type === 'code') {
      parsed.sections.push({
        type: 'code',
        language: node.lang || 'text',
        content: node.value,
      });
    }
  });

  // Extract metadata from JSON blocks or structured content
  try {
    const jsonMatch = cleanedMarkdown.match(/```json\n([\s\S]*?)\n```/);
    if (jsonMatch) {
      const jsonData = JSON.parse(jsonMatch[1]);
      if (jsonData.topicName || jsonData.topic) {
        parsed.metadata = {
          topic: jsonData.topicName || jsonData.topic,
          module: jsonData.moduleName || jsonData.module,
          subject: jsonData.subjectName || jsonData.subject,
          completed: jsonData.completed,
          context: jsonData.context,
        };
      }
      // Extract CTA if present
      if (jsonData.cta) {
        parsed.cta = {
          type: jsonData.cta.type,
          text: jsonData.cta.text,
          action: jsonData.cta.action,
        };
      }
    }
  } catch (e) {
    // Ignore JSON parse errors
  }

  // Heuristic metadata extraction from headings if JSON not found
  if (!parsed.metadata.topic) {
    // Look for patterns like "## Topic: ..." or first heading
    const topicHeading = parsed.sections.find(
      s => s.type === 'heading' && (s.content.toLowerCase().includes('topic') || s.level === 1)
    );
    if (topicHeading) {
      parsed.metadata.topic = topicHeading.content.replace(/^(##?\s*Topic:\s*)/i, '').trim();
    }
  }

  // Extract CTA from markdown patterns (e.g., "Would you like me to...")
  if (!parsed.cta) {
    const ctaPattern = /Would you like me to (create|explain|practice|review|list)([^?]+)\?/i;
    const ctaMatch = cleanedMarkdown.match(ctaPattern);
    if (ctaMatch) {
      parsed.cta = {
        type: ctaMatch[1].toLowerCase(),
        text: ctaMatch[0],
        action: `${ctaMatch[1]}_${ctaMatch[2].trim().replace(/\s+/g, '_')}`,
      };
    }
  }

  return parsed;
}

/**
 * Extract plain text from AST node
 */
function extractText(node) {
  if (node.type === 'text') return node.value;
  if (node.type === 'inlineCode') return `\`${node.value}\``;
  if (node.type === 'strong') return `**${node.children.map(extractText).join('')}**`;
  if (node.type === 'emphasis') return `*${node.children.map(extractText).join('')}*`;
  if (node.children) return node.children.map(extractText).join('');
  return '';
}
