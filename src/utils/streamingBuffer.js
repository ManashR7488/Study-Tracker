/**
 * Buffer markdown chunks and detect incomplete code blocks
 * @param {string} chunk - New text chunk
 * @param {string} accumulated - Previously accumulated text
 * @returns {{safe: string, incomplete: string, isComplete: boolean}}
 */
export function bufferMarkdownChunk(chunk, accumulated) {
  const fullText = accumulated + chunk;
  
  // Count triple backticks
  const backtickMatches = fullText.match(/```/g);
  const backtickCount = backtickMatches ? backtickMatches.length : 0;
  
  // Even count = all fences closed, odd = incomplete block
  const isComplete = backtickCount % 2 === 0;
  
  if (isComplete) {
    return {
      safe: fullText,
      incomplete: '',
      isComplete: true,
    };
  }
  
  // Find last opening fence
  const lastFenceIndex = fullText.lastIndexOf('```');
  
  return {
    safe: fullText.substring(0, lastFenceIndex),
    incomplete: fullText.substring(lastFenceIndex),
    isComplete: false,
  };
}
