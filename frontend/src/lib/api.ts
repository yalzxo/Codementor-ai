const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface LineByLineDetail {
  code: string;
  purpose: string;
  why_exists: string;
  if_removed: string;
}

export interface StepExplanation {
  why: string;
  what_changed: string;
  observation: string;
}

export interface DryRunStep {
  step: number;
  input: string;
  state_changes: string;
  intermediate_values: string;
  output: string;
  executing_line?: number | null;
  step_explanation?: StepExplanation | null;
}

export interface ComplexityDetail {
  time: string;
  space: string;
  explanation: string;
}

export interface FollowUpQuestionDetail {
  question: string;
  answer: string;
}

export interface PatternDetection {
  name: string;
  confidence: number;
  explanation: string;
}

export interface AnalysisResponse {
  algorithm_pattern?: PatternDetection;
  intuition: string;
  thought_process: string;
  line_by_line: LineByLineDetail[];
  dry_run: DryRunStep[];
  complexity: ComplexityDetail;
  interview_explanation: string;
  follow_up_questions: FollowUpQuestionDetail[];
}

export interface AnalysisHistoryItem {
  id: number;
  language: string;
  code: string;
  created_at: string;
  result: AnalysisResponse;
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("codementor_token");
}

function getHeaders(includeAuth = true): HeadersInit {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (includeAuth) {
    const token = getToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  return headers;
}

export const api = {
  async register(email: string, password: string): Promise<{ id: number; email: string }> {
    console.log("REGISTER REQUEST", { email });
    const res = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    console.log("REGISTER RESPONSE", { status: res.status, data });

    if (!res.ok) {
      throw new Error(data.detail || "Registration failed");
    }
    return data;
  },

  async login(email: string, password: string): Promise<string> {
    const formData = new URLSearchParams();
    formData.append("username", email);
    formData.append("password", password);

    console.log("LOGIN REQUEST", { email });

    const res = await fetch(`${API_URL}/auth/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formData.toString(),
    });

    const data = await res.json();
    console.log("LOGIN RESPONSE", {
      status: res.status,
      hasToken: !!data.access_token,
      tokenType: data.token_type,
    });

    if (!res.ok) {
      throw new Error(data.detail || "Login failed");
    }

    localStorage.setItem("codementor_token", data.access_token);
    console.log("TOKEN STORED", { tokenLength: data.access_token.length });
    return data.access_token;
  },

  logout(): void {
    localStorage.removeItem("codementor_token");
    console.log("LOGOUT: token removed from localStorage");
  },

  async getMe(): Promise<{ id: number; email: string } | null> {
    const token = getToken();
    if (!token) {
      console.log("GET ME: no token in localStorage");
      return null;
    }

    try {
      const res = await fetch(`${API_URL}/auth/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("GET ME RESPONSE", { status: res.status });

      if (!res.ok) {
        console.log("GET ME: token invalid, clearing");
        this.logout();
        return null;
      }
      const user = await res.json();
      console.log("GET ME SUCCESS", { email: user.email });
      return user;
    } catch (err) {
      console.log("GET ME ERROR", err);
      return null;
    }
  },

  async analyzeCode(code: string, language: string): Promise<AnalysisResponse> {
    const res = await fetch(`${API_URL}/analyze`, {
      method: "POST",
      headers: getHeaders(true),
      body: JSON.stringify({ code, language }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "Analysis request failed");
    }
    return res.json();
  },

  async getHistory(): Promise<AnalysisHistoryItem[]> {
    const token = getToken();
    if (!token) throw new Error("Authentication required");

    const res = await fetch(`${API_URL}/history`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      throw new Error("Failed to load history");
    }
    return res.json();
  },

  async deleteHistory(id: number): Promise<void> {
    const token = getToken();
    if (!token) throw new Error("Authentication required");

    const res = await fetch(`${API_URL}/history/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      throw new Error("Failed to delete history item");
    }
  },
};
