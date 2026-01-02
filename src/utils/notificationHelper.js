/**
 * Browser Notification Utility for Study Tracker
 * Handles notification permissions, creation, and management
 */

/**
 * Request notification permission from browser
 * @returns {Promise<string>} Permission status: 'granted' | 'denied' | 'default'
 */
export async function requestNotificationPermission() {
  if (!("Notification" in window)) {
    console.warn("This browser does not support notifications");
    return "denied";
  }

  if (Notification.permission === "granted") {
    return "granted";
  }

  if (Notification.permission !== "denied") {
    const permission = await Notification.requestPermission();
    return permission;
  }

  return Notification.permission;
}

/**
 * Check if notifications are supported and permitted
 * @returns {boolean}
 */
export function canShowNotifications() {
  return (
    "Notification" in window &&
    Notification.permission === "granted"
  );
}

/**
 * Show a study suggestion notification
 * @param {Object} suggestion - Suggestion object
 * @param {string} suggestion.title - Notification title
 * @param {string} suggestion.description - Notification body
 * @param {string} suggestion.type - Suggestion type for icon
 * @param {string} suggestion.priority - Priority level
 * @param {Function} onClick - Callback when notification is clicked
 */
export function showSuggestionNotification(suggestion, onClick) {
  if (!canShowNotifications()) {
    console.log("Notifications not available or not permitted");
    return null;
  }

  const { title, description, type, priority } = suggestion;

  // Icon selection based on type
  const iconMap = {
    overdue: '⚠️',
    exam: '📝',
    neglected: '📚',
    break: '☕',
    hydration: '💧',
    progress: '📈',
    ai: '🤖',
  };

  const icon = iconMap[type] || '✨';

  // Create notification options
  const options = {
    body: description,
    icon: '/image.png', // Use app icon
    badge: '/image.png',
    tag: `suggestion-${type}-${Date.now()}`,
    requireInteraction: priority === 'high', // Keep high priority visible
    vibrate: priority === 'high' ? [200, 100, 200] : [100],
    data: { suggestion, timestamp: Date.now() },
  };

  try {
    const notification = new Notification(`${icon} ${title}`, options);

    // Handle click
    notification.onclick = (event) => {
      event.preventDefault();
      window.focus();
      if (onClick) {
        onClick(suggestion);
      }
      notification.close();
    };

    // Auto-close after duration based on priority
    const duration = priority === 'high' ? 10000 : priority === 'medium' ? 7000 : 5000;
    setTimeout(() => notification.close(), duration);

    return notification;
  } catch (error) {
    console.error("Failed to show notification:", error);
    return null;
  }
}

/**
 * Show time-based notification (meals, sleep, breaks)
 * @param {Object} params
 * @param {string} params.title - Notification title
 * @param {string} params.message - Notification body
 * @param {string} params.type - Type: 'meal' | 'sleep' | 'break' | 'hydration'
 * @param {Function} onClick - Callback when clicked
 */
export function showTimeBasedNotification({ title, message, type }, onClick) {
  if (!canShowNotifications()) {
    return null;
  }

  const iconMap = {
    meal: '🍽️',
    sleep: '😴',
    break: '☕',
    hydration: '💧',
    exam: '📝',
    deadline: '⏰',
  };

  const icon = iconMap[type] || '🔔';

  const options = {
    body: message,
    icon: '/image.png',
    badge: '/image.png',
    tag: `time-based-${type}-${Date.now()}`,
    requireInteraction: type === 'exam' || type === 'deadline',
    vibrate: [200, 100, 200],
    data: { type, timestamp: Date.now() },
  };

  try {
    const notification = new Notification(`${icon} ${title}`, options);

    notification.onclick = (event) => {
      event.preventDefault();
      window.focus();
      if (onClick) {
        onClick({ type, title, message });
      }
      notification.close();
    };

    // Auto-close after 8 seconds
    setTimeout(() => notification.close(), 8000);

    return notification;
  } catch (error) {
    console.error("Failed to show time-based notification:", error);
    return null;
  }
}

/**
 * Check if it's time to show a notification based on last shown time
 * @param {string} notificationType - Type of notification
 * @param {number} intervalMinutes - Minimum interval between same notifications
 * @returns {boolean}
 */
export function shouldShowNotification(notificationType, intervalMinutes = 60) {
  const key = `last-notification-${notificationType}`;
  const lastShown = localStorage.getItem(key);

  if (!lastShown) {
    localStorage.setItem(key, Date.now().toString());
    return true;
  }

  const timeSinceLastMs = Date.now() - parseInt(lastShown);
  const timeSinceLastMin = timeSinceLastMs / (1000 * 60);

  if (timeSinceLastMin >= intervalMinutes) {
    localStorage.setItem(key, Date.now().toString());
    return true;
  }

  return false;
}

/**
 * Get notification permission status
 * @returns {string} 'granted' | 'denied' | 'default' | 'unsupported'
 */
export function getNotificationPermission() {
  if (!("Notification" in window)) {
    return "unsupported";
  }
  return Notification.permission;
}

/**
 * Batch show multiple suggestions as notifications
 * @param {Array} suggestions - Array of suggestion objects
 * @param {Function} onClick - Click handler
 * @param {number} maxNotifications - Max number to show (default 3)
 */
export function showSuggestionBatch(suggestions, onClick, maxNotifications = 3) {
  if (!canShowNotifications()) {
    return [];
  }

  // Show only high/medium priority, max 3
  const toShow = suggestions
    .filter(s => s.priority === 'high' || s.priority === 'medium')
    .slice(0, maxNotifications);

  const notifications = toShow.map((suggestion, index) => {
    // Stagger notifications by 1 second each
    return setTimeout(() => {
      showSuggestionNotification(suggestion, onClick);
    }, index * 1000);
  });

  return notifications;
}
