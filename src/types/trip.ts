export type TabKey = "home" | "plan" | "lists" | "split" | "updates";

export type PersonStatus = "receives" | "owes" | "settled";

export type Person = {
  id: string;
  name: string;
  initials: string;
  role: "Owner" | "Admin" | "Member" | "Child";
  type: "user" | "expense_only";
  paid: number;
  share: number;
  balance: number;
  status: PersonStatus;
};

export type Activity = {
  id: string;
  dayId: string;
  time: string;
  title: string;
  location: string;
  note: string;
  weather: string;
  advice: string;
  cost: string;
  reactions: number;
  comments: number;
  attachments: string[];
};

export type TripDay = {
  id: string;
  label: string;
  date: string;
  theme: "ocean" | "adventure" | "city" | "night" | "travel";
  summary: string;
};

export type ChecklistItem = {
  id: string;
  title: string;
  owner?: string;
  done: boolean;
  comments?: number;
};

export type Expense = {
  id: string;
  title: string;
  amount: number;
  paidBy: string;
  paidByPersonId?: string;
  date: string;
  participants: string[];
  participantIds?: string[];
  category: string;
  receipt?: string;
};

export type Settlement = {
  id: string;
  from: string;
  to: string;
  amount: number;
  status: "Pending" | "Paid";
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
  author: string;
  time: string;
  pinned?: boolean;
  reactions: number;
  comments: number;
  attachments?: string[];
};

export type DemoTrip = {
  name: string;
  destination: string;
  dates: string;
  currency: string;
  inviteCode: string;
  members: Person[];
  days: TripDay[];
  activities: Activity[];
  personalList: ChecklistItem[];
  groupList: ChecklistItem[];
  expenses: Expense[];
  settlements: Settlement[];
  announcements: Announcement[];
};
