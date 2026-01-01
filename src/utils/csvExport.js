/**
 * Escape special characters in CSV values
 * @param {string} value - Value to escape
 * @returns {string} Escaped value
 */
const escapeCSV = (value) => {
  if (value == null) return '';
  const stringValue = String(value);
  // If contains comma, quote, or newline, wrap in quotes and escape quotes
  if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }
  return stringValue;
};

/**
 * Generate CSV for subjects
 * @param {Array} subjects - Array of subject objects
 * @returns {string} CSV string
 */
export const generateSubjectsCSV = (subjects) => {
  const headers = ['ID', 'Name', 'Color', 'Description', 'Created At'];
  const rows = subjects.map(subject => [
    escapeCSV(subject.id),
    escapeCSV(subject.name),
    escapeCSV(subject.color),
    escapeCSV(subject.description),
    escapeCSV(subject.createdAt)
  ]);
  
  return [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');
};

/**
 * Generate CSV for modules
 * @param {Array} modules - Array of module objects
 * @returns {string} CSV string
 */
export const generateModulesCSV = (modules) => {
  const headers = ['ID', 'Subject ID', 'Name', 'Topics Count', 'Progress'];
  const rows = modules.map(module => [
    escapeCSV(module.id),
    escapeCSV(module.subjectId),
    escapeCSV(module.name),
    escapeCSV(module.topics?.length || 0),
    escapeCSV(module.progress)
  ]);
  
  return [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');
};

/**
 * Generate CSV for tasks
 * @param {Array} tasks - Array of task objects
 * @returns {string} CSV string
 */
export const generateTasksCSV = (tasks) => {
  const headers = ['ID', 'Title', 'Subject ID', 'Module ID', 'Due Date', 'Priority', 'Completed', 'Completed At'];
  const rows = tasks.map(task => [
    escapeCSV(task.id),
    escapeCSV(task.title),
    escapeCSV(task.subjectId),
    escapeCSV(task.moduleId || ''),
    escapeCSV(task.dueDate),
    escapeCSV(task.priority),
    escapeCSV(task.completed ? 'Yes' : 'No'),
    escapeCSV(task.completedAt || '')
  ]);
  
  return [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');
};
