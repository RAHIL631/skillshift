import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CursorVariant = "default" | "button" | "text";
export type Theme = "dark" | "light";

export type NotificationCategory =
  | "course"
  | "job"
  | "cert"
  | "team"
  | "system";

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning";
  category: NotificationCategory;
  read: boolean;
  timestamp: number;
}

const DEMO_NOTIFICATIONS: Notification[] = [
  {
    id: "1",
    title: "Course Completed: React Advanced Patterns",
    message:
      "Congratulations! You've earned 450 XP and unlocked the React Expert badge.",
    type: "success",
    category: "course",
    read: false,
    timestamp: Date.now() - 1800000,
  },
  {
    id: "2",
    title: "Job Match: Senior AI Engineer at Microsoft",
    message:
      "New 94% match found. Role: Senior AI Engineer · Salary: $185–220K · Remote",
    type: "success",
    category: "job",
    read: false,
    timestamp: Date.now() - 3600000,
  },
  {
    id: "3",
    title: "Certificate Earned: AWS Solutions Architect",
    message:
      "Your AWS Certified Solutions Architect credential has been issued by Amazon Web Services.",
    type: "success",
    category: "cert",
    read: false,
    timestamp: Date.now() - 7200000,
  },
  {
    id: "4",
    title: "Job Match: Staff Frontend Engineer at Salesforce",
    message:
      "New 89% match. Role: Staff Frontend Engineer · Salary: $165–200K · Remote",
    type: "info",
    category: "job",
    read: false,
    timestamp: Date.now() - 10800000,
  },
  {
    id: "5",
    title: "Team Activity: Priya completed TypeScript Mastery",
    message:
      "Your colleague Priya Patel finished TypeScript Advanced and is now ranked #2 on your team.",
    type: "info",
    category: "team",
    read: true,
    timestamp: Date.now() - 18000000,
  },
  {
    id: "6",
    title: "Course Completed: Cloud Architecture on GCP",
    message:
      "You earned 380 XP. Next recommended: Kubernetes for Production Engineers.",
    type: "success",
    category: "course",
    read: true,
    timestamp: Date.now() - 86400000,
  },
  {
    id: "7",
    title: "Certificate Earned: Google Cloud Professional",
    message:
      "GCP Professional Data Engineer credential issued. Added to your portfolio.",
    type: "success",
    category: "cert",
    read: true,
    timestamp: Date.now() - 90000000,
  },
  {
    id: "8",
    title: "System Update: AI Skills Graph 2.0 is Live",
    message:
      "Our AI Skills Graph now processes 500M+ data points for more accurate skill matching.",
    type: "info",
    category: "system",
    read: true,
    timestamp: Date.now() - 172800000,
  },
  {
    id: "9",
    title: "Job Match: Engineering Lead at Accenture",
    message:
      "New 77% match. Role: Engineering Lead — Data Platform · Salary: $155–185K · Remote",
    type: "info",
    category: "job",
    read: true,
    timestamp: Date.now() - 180000000,
  },
  {
    id: "10",
    title: "Team Activity: Marcus joined your learning cohort",
    message:
      "Marcus Williams joined the Cloud Transformation cohort. 6 members now active.",
    type: "info",
    category: "team",
    read: true,
    timestamp: Date.now() - 259200000,
  },
  {
    id: "11",
    title: "Course Completed: Python for Data Engineering",
    message:
      "You earned 520 XP and moved to the top 5% of Python learners on the platform.",
    type: "success",
    category: "course",
    read: true,
    timestamp: Date.now() - 345600000,
  },
  {
    id: "12",
    title: "System Update: New Cohort Learning Feature",
    message:
      "Team leaderboards and cohort sprints are now available. Start a team challenge!",
    type: "info",
    category: "system",
    read: true,
    timestamp: Date.now() - 432000000,
  },
];

interface UIState {
  menuOpen: boolean;
  cursorVariant: CursorVariant;
  theme: Theme;
  notificationPanelOpen: boolean;
  commandPaletteOpen: boolean;
  onboardingComplete: boolean;
  notifications: Notification[];
  setMenuOpen: (open: boolean) => void;
  setCursorVariant: (variant: CursorVariant) => void;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setNotificationPanelOpen: (open: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setOnboardingComplete: (done: boolean) => void;
  addNotification: (n: Omit<Notification, "id" | "timestamp">) => void;
  markAllRead: () => void;
  clearNotifications: () => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      menuOpen: false,
      cursorVariant: "default",
      theme: "dark",
      notificationPanelOpen: false,
      commandPaletteOpen: false,
      onboardingComplete: false,
      notifications: DEMO_NOTIFICATIONS,
      setMenuOpen: (open) => set({ menuOpen: open }),
      setCursorVariant: (variant) => set({ cursorVariant: variant }),
      setTheme: (theme) => {
        set({ theme });
        document.documentElement.classList.toggle("light", theme === "light");
      },
      toggleTheme: () => {
        const next = get().theme === "dark" ? "light" : "dark";
        get().setTheme(next);
      },
      setNotificationPanelOpen: (open) => set({ notificationPanelOpen: open }),
      setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
      setOnboardingComplete: (done) => set({ onboardingComplete: done }),
      addNotification: (n) =>
        set((s) => ({
          notifications: [
            {
              ...n,
              id: Math.random().toString(36).slice(2),
              timestamp: Date.now(),
            },
            ...s.notifications,
          ],
        })),
      markAllRead: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, read: true })),
        })),
      clearNotifications: () => set({ notifications: [] }),
    }),
    { name: "reskilling-os-ui" },
  ),
);
