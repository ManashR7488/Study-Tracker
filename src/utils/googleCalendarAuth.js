/**
 * Google Calendar OAuth Helper Functions
 * Manages authentication flow and token management using gapi-script
 */

import { gapi } from 'gapi-script';
import { GOOGLE_CLIENT_ID, SCOPES, DISCOVERY_DOCS } from '../config/googleCalendar';

const STORAGE_KEY = 'google-calendar-connected';

/**
 * Initialize Google API client
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export const initGoogleClient = async () => {
  try {
    if (!GOOGLE_CLIENT_ID) {
      throw new Error('Google Client ID not configured. Please check your .env file.');
    }

    return new Promise((resolve, reject) => {
      gapi.load('client:auth2', async () => {
        try {
          await gapi.client.init({
            clientId: GOOGLE_CLIENT_ID,
            discoveryDocs: DISCOVERY_DOCS,
            scope: SCOPES.join(' '),
          });

          // Listen for sign-in state changes
          const authInstance = gapi.auth2.getAuthInstance();
          authInstance.isSignedIn.listen((isSignedIn) => {
            localStorage.setItem(STORAGE_KEY, isSignedIn.toString());
          });

          // Set initial connection status
          const isSignedIn = authInstance.isSignedIn.get();
          localStorage.setItem(STORAGE_KEY, isSignedIn.toString());

          resolve({ success: true });
        } catch (error) {
          reject({ success: false, error: error.message });
        }
      });
    });
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Sign in to Google account
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export const signInToGoogle = async () => {
  try {
    const authInstance = gapi.auth2.getAuthInstance();
    
    if (!authInstance) {
      throw new Error('Google API not initialized. Please refresh the page.');
    }

    await authInstance.signIn();
    localStorage.setItem(STORAGE_KEY, 'true');
    
    return { success: true };
  } catch (error) {
    // Handle specific error types
    if (error.error === 'popup_blocked_by_browser') {
      return {
        success: false,
        error: 'Popup blocked by browser. Please allow popups for this site and try again.',
        code: 'popup_blocked'
      };
    }
    
    if (error.error === 'access_denied') {
      return {
        success: false,
        error: 'Calendar access denied. Please grant permission to continue.',
        code: 'access_denied'
      };
    }

    if (error.error === 'idpiframe_initialization_failed') {
      return {
        success: false,
        error: 'Failed to load Google services. Please check your internet connection.',
        code: 'initialization_failed'
      };
    }

    if (error.error === 'invalid_client') {
      return {
        success: false,
        error: 'Invalid Google Client ID. Please check your configuration.',
        code: 'invalid_client'
      };
    }

    return {
      success: false,
      error: error.message || 'Failed to sign in to Google Calendar',
      code: error.error || 'unknown'
    };
  }
};

/**
 * Sign out from Google account
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export const signOutFromGoogle = async () => {
  try {
    const authInstance = gapi.auth2.getAuthInstance();
    
    if (!authInstance) {
      throw new Error('Google API not initialized');
    }

    await authInstance.signOut();
    localStorage.setItem(STORAGE_KEY, 'false');
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Check if user is currently signed in
 * @returns {boolean}
 */
export const isSignedIn = () => {
  try {
    const authInstance = gapi.auth2.getAuthInstance();
    if (!authInstance) {
      // Fallback to localStorage
      return localStorage.getItem(STORAGE_KEY) === 'true';
    }
    return authInstance.isSignedIn.get();
  } catch (error) {
    console.error('Error checking sign-in status:', error);
    return false;
  }
};

/**
 * Get current access token
 * @returns {string|null}
 */
export const getAccessToken = () => {
  try {
    const authInstance = gapi.auth2.getAuthInstance();
    if (!authInstance || !authInstance.isSignedIn.get()) {
      return null;
    }
    
    const currentUser = authInstance.currentUser.get();
    const authResponse = currentUser.getAuthResponse();
    return authResponse.access_token;
  } catch (error) {
    console.error('Error getting access token:', error);
    return null;
  }
};

/**
 * Refresh expired access token
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export const refreshToken = async () => {
  try {
    const authInstance = gapi.auth2.getAuthInstance();
    
    if (!authInstance || !authInstance.isSignedIn.get()) {
      throw new Error('User not signed in');
    }

    const currentUser = authInstance.currentUser.get();
    await currentUser.reloadAuthResponse();
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Get connection status from localStorage
 * @returns {boolean}
 */
export const getStoredConnectionStatus = () => {
  return localStorage.getItem(STORAGE_KEY) === 'true';
};
