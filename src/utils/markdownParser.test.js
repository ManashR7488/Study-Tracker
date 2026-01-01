import { parseLLMMarkdown } from './markdownParser';
import { bufferMarkdownChunk } from './streamingBuffer';

describe('markdownParser', () => {
  describe('parseLLMMarkdown', () => {
    test('extracts tool execution markers with ⚙️ emoji', () => {
      const markdown = '⚙️Executing: explainTopic...\n\nSome content here.';
      const parsed = parseLLMMarkdown(markdown);
      
      expect(parsed.toolExecutions).toHaveLength(1);
      expect(parsed.toolExecutions[0].toolName).toBe('explainTopic');
      expect(parsed.toolExecutions[0].status).toBe('executing');
    });

    test('extracts tool execution markers with 🔧 emoji', () => {
      const markdown = '🔧Executing: createSubject...\n\nCreating subject...';
      const parsed = parseLLMMarkdown(markdown);
      
      expect(parsed.toolExecutions).toHaveLength(1);
      expect(parsed.toolExecutions[0].toolName).toBe('createSubject');
    });

    test('removes [object Object] artifacts', () => {
      const markdown = 'Here is some content [object Object] and more text.';
      const parsed = parseLLMMarkdown(markdown);
      
      expect(parsed.rawMarkdown).not.toContain('[object Object]');
    });

    test('extracts JSON metadata from code block', () => {
      const markdown = `
\`\`\`json
{
  "topicName": "Laplace Transforms",
  "moduleName": "Module 1",
  "subjectName": "Math III",
  "completed": false,
  "context": "Advanced calculus topic"
}
\`\`\`

## Laplace Transforms

Content here...
`;
      const parsed = parseLLMMarkdown(markdown);
      
      expect(parsed.metadata.topic).toBe('Laplace Transforms');
      expect(parsed.metadata.module).toBe('Module 1');
      expect(parsed.metadata.subject).toBe('Math III');
      expect(parsed.metadata.completed).toBe(false);
      expect(parsed.metadata.context).toBe('Advanced calculus topic');
    });

    test('extracts CTA from JSON block', () => {
      const markdown = `
\`\`\`json
{
  "topicName": "Neural Networks",
  "cta": {
    "type": "practice",
    "text": "Would you like practice problems?",
    "action": "create_practice_problems"
  }
}
\`\`\`

Content...
`;
      const parsed = parseLLMMarkdown(markdown);
      
      expect(parsed.cta).toBeDefined();
      expect(parsed.cta.type).toBe('practice');
      expect(parsed.cta.text).toBe('Would you like practice problems?');
      expect(parsed.cta.action).toBe('create_practice_problems');
    });

    test('extracts CTA from markdown pattern', () => {
      const markdown = `
## Topic Explanation

Some content here.

Would you like me to create practice problems for this topic?
`;
      const parsed = parseLLMMarkdown(markdown);
      
      expect(parsed.cta).toBeDefined();
      expect(parsed.cta.type).toBe('create');
      expect(parsed.cta.text).toContain('Would you like me to create');
    });

    test('extracts headings from markdown', () => {
      const markdown = `
## Core Concept

### Key Points

#### Example
`;
      const parsed = parseLLMMarkdown(markdown);
      
      const headings = parsed.sections.filter(s => s.type === 'heading');
      expect(headings).toHaveLength(3);
      expect(headings[0].level).toBe(2);
      expect(headings[0].content).toBe('Core Concept');
    });

    test('extracts code blocks with language', () => {
      const markdown = `
\`\`\`python
def laplace_transform(t):
    return np.exp(-s * t)
\`\`\`
`;
      const parsed = parseLLMMarkdown(markdown);
      
      const codeBlocks = parsed.sections.filter(s => s.type === 'code');
      expect(codeBlocks).toHaveLength(1);
      expect(codeBlocks[0].language).toBe('python');
      expect(codeBlocks[0].content).toContain('laplace_transform');
    });

    test('extracts lists from markdown', () => {
      const markdown = `
- Point 1
- Point 2
- Point 3
`;
      const parsed = parseLLMMarkdown(markdown);
      
      const lists = parsed.sections.filter(s => s.type === 'list');
      expect(lists).toHaveLength(1);
      expect(lists[0].items).toHaveLength(3);
      expect(lists[0].ordered).toBe(false);
    });

    test('heuristic metadata extraction from headings', () => {
      const markdown = `
## Topic: Fourier Series

Content explaining Fourier series...
`;
      const parsed = parseLLMMarkdown(markdown);
      
      expect(parsed.metadata.topic).toBe('Fourier Series');
    });

    test('parses complete Laplace transform explanation', () => {
      const markdown = `
⚙️Executing: explainTopic...

\`\`\`json
{
  "topicName": "Laplace Transforms",
  "moduleName": "Module 1",
  "subjectName": "Math III",
  "completed": false,
  "context": "This topic is part of Module 1 in Math III",
  "cta": {
    "type": "practice",
    "text": "Would you like practice problems?",
    "action": "create_practice_problems"
  }
}
\`\`\`

## Laplace Transforms

The Laplace transform is a powerful integral transform used in engineering and physics.

### Core Concept
- Converts time-domain functions to frequency domain
- Defined as: L{f(t)} = F(s) = ∫₀^∞ e^(-st) f(t) dt
- Useful for solving differential equations

### Example
\`\`\`python
import numpy as np
import scipy.integrate as integrate

def laplace_transform(f, s, t_max=10):
    integrand = lambda t: f(t) * np.exp(-s * t)
    result, error = integrate.quad(integrand, 0, t_max)
    return result
\`\`\`

### Study Tips
1. Memorize common transform pairs
2. Practice partial fraction decomposition
3. Review convolution theorem

Would you like me to create practice problems for Laplace transforms?
`;
      
      const parsed = parseLLMMarkdown(markdown);
      
      // Tool execution
      expect(parsed.toolExecutions).toHaveLength(1);
      expect(parsed.toolExecutions[0].toolName).toBe('explainTopic');
      
      // Metadata
      expect(parsed.metadata.topic).toBe('Laplace Transforms');
      expect(parsed.metadata.module).toBe('Module 1');
      expect(parsed.metadata.subject).toBe('Math III');
      
      // CTA
      expect(parsed.cta).toBeDefined();
      expect(parsed.cta.type).toBe('practice');
      
      // Sections
      const headings = parsed.sections.filter(s => s.type === 'heading');
      expect(headings.length).toBeGreaterThan(0);
      
      const codeBlocks = parsed.sections.filter(s => s.type === 'code');
      expect(codeBlocks).toHaveLength(2); // json + python
    });
  });
});

describe('streamingBuffer', () => {
  describe('bufferMarkdownChunk', () => {
    test('detects complete markdown with no code blocks', () => {
      const text = 'Simple markdown text with **bold** and *italic*.';
      const result = bufferMarkdownChunk('', text);
      
      expect(result.isComplete).toBe(true);
      expect(result.safe).toBe(text);
      expect(result.incomplete).toBe('');
    });

    test('detects complete markdown with closed code fence', () => {
      const text = 'Here is code:\n```python\nprint("hello")\n```\nDone.';
      const result = bufferMarkdownChunk('', text);
      
      expect(result.isComplete).toBe(true);
      expect(result.safe).toBe(text);
      expect(result.incomplete).toBe('');
    });

    test('detects incomplete markdown with unclosed code fence', () => {
      const text = 'Here is code:\n```python\nprint("hello")';
      const result = bufferMarkdownChunk('', text);
      
      expect(result.isComplete).toBe(false);
      expect(result.safe).toBe('Here is code:\n');
      expect(result.incomplete).toBe('```python\nprint("hello")');
    });

    test('withholds incomplete code fence from rendering', () => {
      const chunk1 = 'Some text\n```python\ndef func():';
      const result = bufferMarkdownChunk('', chunk1);
      
      expect(result.isComplete).toBe(false);
      expect(result.safe).not.toContain('```');
      expect(result.incomplete).toContain('```python');
    });

    test('renders complete code block after closing fence arrives', () => {
      const chunk1 = 'Some text\n```python\ndef func():\n    pass\n```';
      const result = bufferMarkdownChunk('', chunk1);
      
      expect(result.isComplete).toBe(true);
      expect(result.safe).toContain('```python');
      expect(result.safe).toContain('```');
    });

    test('handles multiple code blocks correctly', () => {
      const text = '```js\ncode1\n```\nText\n```py\ncode2\n```';
      const result = bufferMarkdownChunk('', text);
      
      expect(result.isComplete).toBe(true);
      expect(result.safe).toBe(text);
    });

    test('streaming safety: incomplete fence never rendered', () => {
      // Simulate streaming chunks
      let accumulated = '';
      
      // Chunk 1: Start of code block
      accumulated = 'Text before\n```python\n';
      let result = bufferMarkdownChunk('', accumulated);
      expect(result.isComplete).toBe(false);
      expect(result.safe).not.toContain('```');
      
      // Chunk 2: Middle of code block
      accumulated += 'def function():\n';
      result = bufferMarkdownChunk('', accumulated);
      expect(result.isComplete).toBe(false);
      expect(result.safe).not.toContain('```');
      
      // Chunk 3: End of code block
      accumulated += '    return True\n```';
      result = bufferMarkdownChunk('', accumulated);
      expect(result.isComplete).toBe(true);
      expect(result.safe).toContain('```python');
      expect(result.safe).toContain('def function()');
    });

    test('edge case: triple backticks in string literal', () => {
      const text = 'Code: ```python\nprint("```")\n```';
      const result = bufferMarkdownChunk('', text);
      
      // Should detect 3 backticks = incomplete (odd count)
      expect(result.isComplete).toBe(false);
    });
  });
});
