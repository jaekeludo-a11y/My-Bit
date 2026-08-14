// iCloud Authentication Module

export interface AuthSession {
  id: string;
  email: string;
  token: string;
  createdAt: number;
  expiresAt: number;
  isActive: boolean;
}

export interface AuthCredentials {
  email: string;
  password: string;
  rememberMe: boolean;
}

export class VaultAuthManager {
  private sessions: Map<string, AuthSession> = new Map();
  private currentSession: AuthSession | null = null;
  private SESSION_STORAGE_KEY = 'vault-auth-sessions';
  private CURRENT_SESSION_KEY = 'vault-current-session';
  private SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 hours

  constructor() {
    this.loadSessions();
  }

  /**
   * Login with iCloud credentials
   */
  async login(credentials: AuthCredentials): Promise<AuthSession | null> {
    try {
      // Validate email format
      if (!this.isValidEmail(credentials.email)) {
        throw new Error('Invalid email format');
      }

      // Create session
      const session = this.createSession(credentials.email);

      // Store session
      this.sessions.set(session.id, session);
      this.currentSession = session;

      // Persist sessions
      this.saveSessions();

      console.log(`✓ Logged in as ${credentials.email}`);
      return session;
    } catch (error) {
      console.error('Login failed:', error);
      return null;
    }
  }

  /**
   * Logout current session
   */
  logout(): boolean {
    if (!this.currentSession) {
      return false;
    }

    const sessionId = this.currentSession.id;
    this.sessions.delete(sessionId);
    this.currentSession = null;

    this.saveSessions();

    console.log('✓ Logged out');
    return true;
  }

  /**
   * Get current active session
   */
  getCurrentSession(): AuthSession | null {
    if (!this.currentSession) {
      return null;
    }

    // Check if session is still valid
    if (this.currentSession.expiresAt < Date.now()) {
      this.logout();
      return null;
    }

    return this.currentSession;
  }

  /**
   * Restore session from storage
   */
  restoreSession(sessionId: string): AuthSession | null {
    const session = this.sessions.get(sessionId);

    if (!session) {
      return null;
    }

    // Check if session is still valid
    if (session.expiresAt < Date.now()) {
      this.sessions.delete(sessionId);
      this.saveSessions();
      return null;
    }

    this.currentSession = session;
    return session;
  }

  /**
   * List all active sessions
   */
  listSessions(): AuthSession[] {
    const activeSessions: AuthSession[] = [];

    for (const [id, session] of this.sessions) {
      if (session.expiresAt > Date.now()) {
        activeSessions.push(session);
      } else {
        this.sessions.delete(id);
      }
    }

    this.saveSessions();
    return activeSessions;
  }

  /**
   * Verify session token
   */
  verifyToken(token: string): boolean {
    if (!this.currentSession) {
      return false;
    }

    if (this.currentSession.token !== token) {
      return false;
    }

    if (this.currentSession.expiresAt < Date.now()) {
      this.logout();
      return false;
    }

    return true;
  }

  /**
   * Refresh session token
   */
  refreshToken(): AuthSession | null {
    if (!this.currentSession) {
      return null;
    }

    // Check if session is still valid
    if (this.currentSession.expiresAt < Date.now()) {
      this.logout();
      return null;
    }

    // Create new token
    this.currentSession.token = this.generateToken();
    this.currentSession.expiresAt = Date.now() + this.SESSION_DURATION;

    this.saveSessions();
    return this.currentSession;
  }

  /**
   * Clear all sessions
   */
  clearAllSessions(): void {
    this.sessions.clear();
    this.currentSession = null;
    this.saveSessions();
  }

  // Private methods

  private createSession(email: string): AuthSession {
    const id = this.generateSessionId();
    const token = this.generateToken();
    const now = Date.now();

    return {
      id,
      email,
      token,
      createdAt: now,
      expiresAt: now + this.SESSION_DURATION,
      isActive: true,
    };
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateToken(): string {
    return `token_${Date.now()}_${Math.random().toString(36).substr(2, 18)}`;
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private saveSessions(): void {
    const sessionsData = Array.from(this.sessions.entries()).map(([id, session]) => ({
      id,
      ...session,
    }));

    localStorage.setItem(this.SESSION_STORAGE_KEY, JSON.stringify(sessionsData));

    if (this.currentSession) {
      localStorage.setItem(this.CURRENT_SESSION_KEY, JSON.stringify(this.currentSession));
    }
  }

  private loadSessions(): void {
    try {
      const sessionsData = localStorage.getItem(this.SESSION_STORAGE_KEY);
      if (sessionsData) {
        const sessions = JSON.parse(sessionsData);
        sessions.forEach((session: AuthSession) => {
          this.sessions.set(session.id, session);
        });
      }

      const currentSessionData = localStorage.getItem(this.CURRENT_SESSION_KEY);
      if (currentSessionData) {
        this.currentSession = JSON.parse(currentSessionData);
      }
    } catch (error) {
      console.error('Failed to load sessions:', error);
    }
  }
}
