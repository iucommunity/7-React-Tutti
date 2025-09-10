// Request queue to prevent bulk concurrent requests and handle auth failures
class SupabaseRequestQueue {
  constructor() {
    this.queue = [];
    this.processing = false;
    this.delay = 300; // 300ms between requests
    this.maxConcurrent = 2; // Max 2 concurrent requests
    this.activeRequests = 0;
    this.authRecoveryInProgress = false;
  }

  async add(requestFn, priority = 'normal', retryable = true) {
    return new Promise((resolve, reject) => {
      this.queue.push({ 
        requestFn, 
        resolve, 
        reject, 
        priority,
        retryable,
        timestamp: Date.now(),
        attempts: 0,
        maxAttempts: retryable ? 2 : 1
      });
      
      // Sort by priority (auth requests first, then by timestamp)
      this.queue.sort((a, b) => {
        if (a.priority === 'auth' && b.priority !== 'auth') return -1;
        if (b.priority === 'auth' && a.priority !== 'auth') return 1;
        return a.timestamp - b.timestamp;
      });
      
      this.process();
    });
  }

  async process() {
    if (this.processing || this.queue.length === 0 || this.activeRequests >= this.maxConcurrent) {
      return;
    }
    
    this.processing = true;
    const request = this.queue.shift();
    this.activeRequests++;
    
    try {
      const result = await request.requestFn();
      request.resolve(result);
    } catch (error) {
      console.error('Request failed:', error);
      
      // Handle different error types
      if (error.status === 429) {
        // Rate limited - wait longer and retry if retryable
        if (request.retryable && request.attempts < request.maxAttempts) {
          request.attempts++;
          console.log(`Rate limited, retrying request in 2 seconds (attempt ${request.attempts}/${request.maxAttempts})`);
          
          // Put request back in queue with delay
          setTimeout(() => {
            this.queue.unshift(request);
            this.process();
          }, 2000);
        } else {
          request.reject(new Error('Rate limited. Please wait a moment and try again.'));
        }
      } else if (error.status === 401 || error.status === 403) {
        // Authentication error - trigger auth recovery
        console.log('Authentication error detected, triggering recovery...');
        this.handleAuthError(request, error);
      } else if (error.status === 406) {
        // Request format error - don't retry
        request.reject(new Error('Request format error. Please refresh the page.'));
      } else {
        // Other errors - retry if retryable
        if (request.retryable && request.attempts < request.maxAttempts) {
          request.attempts++;
          console.log(`Request failed, retrying in 1 second (attempt ${request.attempts}/${request.maxAttempts})`);
          
          setTimeout(() => {
            this.queue.unshift(request);
            this.process();
          }, 1000);
        } else {
          request.reject(error);
        }
      }
    } finally {
      this.activeRequests--;
      this.processing = false;
      
      // Process next request after delay
      setTimeout(() => {
        this.process();
      }, this.delay);
    }
  }

  async handleAuthError(request, error) {
    if (this.authRecoveryInProgress) {
      // If auth recovery is already in progress, wait for it
      console.log('Auth recovery already in progress, waiting...');
      setTimeout(() => {
        this.queue.unshift(request);
        this.process();
      }, 1000);
      return;
    }

    this.authRecoveryInProgress = true;
    
    try {
      // Trigger auth recovery by dispatching a custom event
      window.dispatchEvent(new CustomEvent('auth-recovery-needed', { 
        detail: { error, request } 
      }));
      
      // Wait a bit for auth recovery
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Retry the request
      if (request.retryable && request.attempts < request.maxAttempts) {
        request.attempts++;
        this.queue.unshift(request);
      } else {
        request.reject(error);
      }
    } finally {
      this.authRecoveryInProgress = false;
    }
  }

  // Clear all pending requests (useful when user logs out)
  clear() {
    this.queue.forEach(request => {
      request.reject(new Error('Request cancelled due to logout'));
    });
    this.queue = [];
    this.activeRequests = 0;
    this.processing = false;
  }

  // Get queue status for debugging
  getStatus() {
    return {
      queueLength: this.queue.length,
      activeRequests: this.activeRequests,
      processing: this.processing,
      authRecoveryInProgress: this.authRecoveryInProgress
    };
  }
}

export const requestQueue = new SupabaseRequestQueue();
