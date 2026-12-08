/**
 * Local Demo Authentication Service
 * ---------------------------------------------------------------------------
 * NOTE: This is a client-side local demo authentication implementation backed
 * by localStorage so users can test Sign Up, Sign In, Profile, and Log Out
 * without a backend server. It is NOT intended as secure production
 * authentication.
 *
 * Future backend integration: replace the methods below with API calls
 * (e.g., fetch('/api/auth/login'), HTTP-only cookies, JWT/OAuth).
 */

const USERS_KEY = "cinevault-demo-users-v1";
const SESSION_KEY = "cinevault-demo-session-v1";

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / blocked storage errors
  }
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    authMode: "local-demo",
  };
}

export const authService = {
  getSession() {
    const session = readJson(SESSION_KEY, null);
    return session?.user ? session.user : null;
  },

  signUp({ name, email, password, confirmPassword }) {
    const cleanName = String(name || "").trim();
    const cleanEmail = normalizeEmail(email);

    if (cleanName.length < 2) {
      throw new Error("Please enter your full name (at least 2 characters).");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error("Please enter a valid email address.");
    }
    if (!password || password.length < 6) {
      throw new Error("Password must be at least 6 characters long.");
    }
    if (password !== confirmPassword) {
      throw new Error("Passwords do not match.");
    }

    const users = readJson(USERS_KEY, []);
    if (users.some((u) => u.email === cleanEmail)) {
      throw new Error("An account with this email already exists. Please sign in.");
    }

    const newUser = {
      id: `user-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      // Local demo only — never store plaintext credentials in production
      demoPasscode: btoa(unescape(encodeURIComponent(password))),
      createdAt: new Date().toISOString(),
    };

    writeJson(USERS_KEY, [...users, newUser]);
    const publicUser = sanitizeUser(newUser);
    writeJson(SESSION_KEY, { user: publicUser, signedInAt: new Date().toISOString() });
    return publicUser;
  },

  signIn({ email, password }) {
    const cleanEmail = normalizeEmail(email);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error("Please enter a valid email address.");
    }
    if (!password) {
      throw new Error("Please enter your password.");
    }

    const users = readJson(USERS_KEY, []);
    const encoded = btoa(unescape(encodeURIComponent(password)));
    const match = users.find((u) => u.email === cleanEmail && u.demoPasscode === encoded);

    if (!match) {
      throw new Error("Invalid email or password.");
    }

    const publicUser = sanitizeUser(match);
    writeJson(SESSION_KEY, { user: publicUser, signedInAt: new Date().toISOString() });
    return publicUser;
  },

  signInDemoAccount() {
    const demoEmail = "demo@cinevault.app";
    const users = readJson(USERS_KEY, []);
    let demoUser = users.find((u) => u.email === demoEmail);
    if (!demoUser) {
      demoUser = {
        id: "user-demo-cinevault",
        name: "Alex Mercer",
        email: demoEmail,
        demoPasscode: btoa("cinevault123"),
        createdAt: new Date().toISOString(),
      };
      writeJson(USERS_KEY, [...users, demoUser]);
    }
    const publicUser = sanitizeUser(demoUser);
    writeJson(SESSION_KEY, { user: publicUser, signedInAt: new Date().toISOString() });
    return publicUser;
  },

  signOut() {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
  },
};
