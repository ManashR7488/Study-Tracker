/**
 * Suggestion Engine - Rule-based utilities for generating study suggestions
 * Provides helper functions to analyze study data and identify actionable items
 */

/**
 * Get all overdue tasks
 * @param {Array} tasks - All tasks
 * @param {string} todayDate - Today's date in YYYY-MM-DD format
 * @returns {Array} Overdue tasks
 */
export function getOverdueTasks(tasks, todayDate) {
  const today = new Date(todayDate);
  
  return tasks.filter((task) => {
    if (task.completed) return false;
    
    const dueDate = new Date(task.dueDate);
    return dueDate < today;
  }).sort((a, b) => {
    // Sort by due date (oldest first)
    return new Date(a.dueDate) - new Date(b.dueDate);
  });
}

/**
 * Calculate days since last study session for a subject
 * @param {string} subjectId - Subject ID
 * @param {Array} sessions - All study sessions
 * @param {string} todayDate - Today's date in YYYY-MM-DD format
 * @returns {number} Days since last study (Infinity if never studied)
 */
export function getDaysSinceLastStudy(subjectId, sessions, todayDate) {
  const today = new Date(todayDate);
  
  // Filter sessions for this subject
  const subjectSessions = sessions.filter((s) => s.subjectId === subjectId);
  
  if (subjectSessions.length === 0) {
    return Infinity; // Never studied
  }
  
  // Find most recent session
  const lastSession = subjectSessions.reduce((latest, current) => {
    const currentDate = new Date(current.date);
    const latestDate = new Date(latest.date);
    return currentDate > latestDate ? current : latest;
  });
  
  const lastStudyDate = new Date(lastSession.date);
  const diffTime = Math.abs(today - lastStudyDate);
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
}

/**
 * Get subjects that haven't been studied recently
 * @param {Array} subjects - All subjects
 * @param {Array} sessions - All study sessions
 * @param {string} todayDate - Today's date in YYYY-MM-DD format
 * @param {number} thresholdDays - Days threshold (default: 3)
 * @returns {Array} Neglected subjects with days since study
 */
export function getNeglectedSubjects(subjects, sessions, todayDate, thresholdDays = 3) {
  return subjects
    .map((subject) => {
      const daysSinceStudy = getDaysSinceLastStudy(subject.id, sessions, todayDate);
      return {
        ...subject,
        daysSinceStudy,
      };
    })
    .filter((subject) => subject.daysSinceStudy >= thresholdDays)
    .sort((a, b) => b.daysSinceStudy - a.daysSinceStudy); // Most neglected first
}

/**
 * Get upcoming exams within specified days
 * @param {Array} events - All calendar events
 * @param {string} todayDate - Today's date in YYYY-MM-DD format
 * @param {number} daysAhead - Look ahead days (default: 7)
 * @returns {Array} Upcoming exams with days until
 */
export function getUpcomingExams(events, todayDate, daysAhead = 7) {
  const today = new Date(todayDate);
  const futureDate = new Date(today);
  futureDate.setDate(futureDate.getDate() + daysAhead);
  
  return events
    .filter((event) => event.type === 'exam')
    .map((event) => {
      const examDate = new Date(event.date);
      const diffTime = examDate - today;
      const daysUntil = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      return {
        ...event,
        daysUntil,
      };
    })
    .filter((event) => event.daysUntil >= 0 && event.daysUntil <= daysAhead)
    .sort((a, b) => a.daysUntil - b.daysUntil); // Soonest first
}

/**
 * Calculate total study time for today
 * @param {Array} sessions - All study sessions
 * @param {string} todayDate - Today's date in YYYY-MM-DD format
 * @returns {number} Total minutes studied today
 */
export function getStudyTimeToday(sessions, todayDate) {
  const todaySessions = sessions.filter((session) => session.date === todayDate);
  
  return todaySessions.reduce((total, session) => {
    return total + (session.duration || 0);
  }, 0);
}

/**
 * Get high-priority tasks due soon
 * @param {Array} tasks - All tasks
 * @param {string} todayDate - Today's date in YYYY-MM-DD format
 * @param {number} daysAhead - Look ahead days (default: 3)
 * @returns {Array} High-priority tasks due soon
 */
export function getHighPriorityTasksDueSoon(tasks, todayDate, daysAhead = 3) {
  const today = new Date(todayDate);
  const futureDate = new Date(today);
  futureDate.setDate(futureDate.getDate() + daysAhead);
  
  return tasks
    .filter((task) => {
      if (task.completed) return false;
      if (task.priority !== 'high') return false;
      
      const dueDate = new Date(task.dueDate);
      return dueDate >= today && dueDate <= futureDate;
    })
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
}

/**
 * Get tasks due today
 * @param {Array} tasks - All tasks
 * @param {string} todayDate - Today's date in YYYY-MM-DD format
 * @returns {Array} Tasks due today
 */
export function getTasksDueToday(tasks, todayDate) {
  return tasks
    .filter((task) => !task.completed && task.dueDate === todayDate)
    .sort((a, b) => {
      // Sort by priority: high > medium > low
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
}

/**
 * Get incomplete modules with high progress (almost done)
 * @param {Array} modules - All modules
 * @param {number} progressThreshold - Minimum progress percentage (default: 70)
 * @returns {Array} Modules with high progress
 */
export function getAlmostCompleteModules(modules, progressThreshold = 70) {
  return modules
    .filter((module) => {
      return module.progress >= progressThreshold && module.progress < 100;
    })
    .sort((a, b) => b.progress - a.progress); // Highest progress first
}

/**
 * Get quick win tasks (low priority, due soon)
 * @param {Array} tasks - All tasks
 * @param {string} todayDate - Today's date in YYYY-MM-DD format
 * @param {number} daysAhead - Look ahead days (default: 3)
 * @returns {Array} Quick win tasks
 */
export function getQuickWinTasks(tasks, todayDate, daysAhead = 3) {
  const today = new Date(todayDate);
  const futureDate = new Date(today);
  futureDate.setDate(futureDate.getDate() + daysAhead);
  
  return tasks
    .filter((task) => {
      if (task.completed) return false;
      if (task.priority !== 'low') return false;
      
      const dueDate = new Date(task.dueDate);
      return dueDate >= today && dueDate <= futureDate;
    })
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
}

/**
 * Check if user should take a break based on study time
 * @param {number} studyMinutesToday - Minutes studied today
 * @param {number} threshold - Threshold in minutes (default: 120)
 * @returns {boolean} Whether to suggest a break
 */
export function shouldTakeBreak(studyMinutesToday, threshold = 120) {
  return studyMinutesToday >= threshold;
}

/**
 * Format days into human-readable string
 * @param {number} days - Number of days
 * @returns {string} Formatted string
 */
export function formatDays(days) {
  if (days === 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days === Infinity) return 'never';
  return `${days} days ago`;
}

/**
 * Format days until into human-readable string
 * @param {number} days - Number of days
 * @returns {string} Formatted string
 */
export function formatDaysUntil(days) {
  if (days === 0) return 'today';
  if (days === 1) return 'tomorrow';
  return `in ${days} days`;
}

/**
 * Generate rule-based suggestions (fallback when AI fails)
 * @param {Object} studyData - Study store data
 * @param {string} todayDate - Today's date
 * @returns {Array} Array of suggestion objects
 */
export function generateRuleBasedSuggestions(studyData, todayDate) {
  const suggestions = [];
  
  const { tasks, subjects, modules, sessions, events } = studyData;
  
  // 1. Overdue tasks (highest priority)
  const overdueTasks = getOverdueTasks(tasks, todayDate);
  overdueTasks.slice(0, 2).forEach((task) => {
    const daysOverdue = Math.abs(
      Math.floor((new Date(todayDate) - new Date(task.dueDate)) / (1000 * 60 * 60 * 24))
    );
    
    suggestions.push({
      id: crypto.randomUUID(),
      priority: 'high',
      title: `Complete: ${task.title}`,
      description: `This task is ${daysOverdue} day${daysOverdue > 1 ? 's' : ''} overdue. Complete it ASAP.`,
      reason: `Overdue by ${daysOverdue} day${daysOverdue > 1 ? 's' : ''}`,
      type: 'overdue',
      timestamp: new Date().toISOString(),
      action: { type: 'navigate', payload: { page: 'tasks', taskId: task.id } },
    });
  });
  
  // 2. Upcoming exams
  const upcomingExams = getUpcomingExams(events, todayDate, 7);
  upcomingExams.slice(0, 1).forEach((exam) => {
    suggestions.push({
      id: crypto.randomUUID(),
      priority: exam.daysUntil <= 1 ? 'high' : 'medium',
      title: `Exam: ${exam.title}`,
      description: `Prepare for your exam ${formatDaysUntil(exam.daysUntil)}. Review key topics.`,
      reason: `Exam ${formatDaysUntil(exam.daysUntil)}`,
      type: 'exam',
      timestamp: new Date().toISOString(),
    });
  });
  
  // 3. Neglected subjects
  const neglectedSubjects = getNeglectedSubjects(subjects, sessions, todayDate, 3);
  neglectedSubjects.slice(0, 2).forEach((subject) => {
    suggestions.push({
      id: crypto.randomUUID(),
      priority: 'medium',
      title: `Review ${subject.name}`,
      description: `You haven't studied this subject in ${subject.daysSinceStudy} days. Log a session today.`,
      reason: `Last studied ${subject.daysSinceStudy} days ago`,
      type: 'neglected',
      timestamp: new Date().toISOString(),
      action: { type: 'startSession', payload: { subjectId: subject.id } },
    });
  });
  
  // 4. Almost complete modules
  const almostComplete = getAlmostCompleteModules(modules, 70);
  if (almostComplete.length > 0) {
    const module = almostComplete[0];
    const remainingTopics = module.topics.filter((t) => !t.completed).length;
    
    suggestions.push({
      id: crypto.randomUUID(),
      priority: 'medium',
      title: `Complete ${module.name}`,
      description: `You're ${Math.round(module.progress)}% done! Finish ${remainingTopics} remaining topic${remainingTopics > 1 ? 's' : ''}.`,
      reason: `${Math.round(module.progress)}% complete`,
      type: 'progress',
      timestamp: new Date().toISOString(),
    });
  }
  
  // 5. Break reminder (if studied > 2 hours today)
  const studyTimeToday = getStudyTimeToday(sessions, todayDate);
  if (shouldTakeBreak(studyTimeToday, 120)) {
    suggestions.push({
      id: crypto.randomUUID(),
      priority: 'low',
      title: 'Take a 15-minute break',
      description: `You've studied for ${Math.round(studyTimeToday / 60)} hours today. Rest your eyes and stretch.`,
      reason: `${Math.round(studyTimeToday / 60)}h continuous study`,
      type: 'break',
      timestamp: new Date().toISOString(),
    });
  }
  
  // Limit to max 5 suggestions
  return suggestions.slice(0, 5);
}
