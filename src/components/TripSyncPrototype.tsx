"use client";

import { useMemo, useState } from "react";
import {
  Bell,
  CalendarDays,
  Check,
  ChevronRight,
  CircleDollarSign,
  CloudSun,
  FileText,
  Home,
  ListChecks,
  LogOut,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Paperclip,
  Plus,
  Settings,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { demoTrip } from "@/data/demoTrip";
import type { Activity, Person, TabKey, TripDay } from "@/types/trip";

const themeStyles: Record<TripDay["theme"], string> = {
  ocean: "from-cyan-500 via-sky-500 to-blue-700",
  adventure: "from-emerald-500 via-lime-500 to-amber-500",
  city: "from-rose-400 via-orange-400 to-slate-700",
  night: "from-slate-900 via-indigo-800 to-fuchsia-700",
  travel: "from-coral via-amber-400 to-sky-500",
};

const tabs: Array<{ key: TabKey; label: string; icon: typeof Home }> = [
  { key: "home", label: "Home", icon: Home },
  { key: "plan", label: "Plan", icon: CalendarDays },
  { key: "lists", label: "Lists", icon: ListChecks },
  { key: "split", label: "Split", icon: CircleDollarSign },
  { key: "updates", label: "Updates", icon: Bell },
];

export function TripSyncPrototype({
  user,
  onSignOut,
}: {
  user: User;
  onSignOut: () => void;
}) {
  const [activeTab, setActiveTab] = useState<TabKey>("home");
  const [selectedDayId, setSelectedDayId] = useState(demoTrip.days[1].id);
  const [listMode, setListMode] = useState<"personal" | "group">("group");

  const selectedDay = demoTrip.days.find((day) => day.id === selectedDayId) ?? demoTrip.days[0];
  const dayActivities = demoTrip.activities.filter((activity) => activity.dayId === selectedDay.id);
  const pinnedAnnouncement = demoTrip.announcements.find((announcement) => announcement.pinned);
  const totalSpend = demoTrip.expenses.reduce((total, expense) => total + expense.amount, 0);

  return (
    <main className="min-h-screen bg-[#f7f5ef] text-slate-950">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col lg:grid lg:grid-cols-[360px_minmax(0,1fr)]">
        <aside className="hidden border-r border-white/70 bg-white/65 p-6 shadow-sm backdrop-blur lg:block">
          <BrandBlock />
          <DashboardPreview totalSpend={totalSpend} />
        </aside>

        <section className="flex min-h-screen flex-col">
          <TripHeader selectedDay={selectedDay} user={user} onSignOut={onSignOut} />

          <div className="flex-1 px-4 pb-28 pt-4 sm:px-6 lg:px-8 lg:pb-8">
            {activeTab === "home" && (
              <HomeTab selectedDay={selectedDay} pinnedTitle={pinnedAnnouncement?.title ?? ""} />
            )}
            {activeTab === "plan" && (
              <PlanTab
                selectedDay={selectedDay}
                selectedDayId={selectedDayId}
                onSelectDay={setSelectedDayId}
                activities={dayActivities}
              />
            )}
            {activeTab === "lists" && (
              <ListsTab mode={listMode} onModeChange={setListMode} />
            )}
            {activeTab === "split" && <SplitTab totalSpend={totalSpend} />}
            {activeTab === "updates" && <UpdatesTab />}
          </div>

          <BottomNavigation activeTab={activeTab} onTabChange={setActiveTab} />
        </section>
      </div>
    </main>
  );
}

function BrandBlock() {
  return (
    <div className="mb-8">
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-[8px] bg-slate-950 text-white shadow-sm">
        <Sparkles className="h-6 w-6" />
      </div>
      <p className="text-sm font-semibold text-cyan-700">TripSync</p>
      <h1 className="mt-2 text-3xl font-semibold leading-tight text-slate-950">
        Plan together. Split clearly. Travel lighter.
      </h1>
      <p className="mt-4 text-sm leading-6 text-slate-600">
        Demo trip workspace for itinerary, lists, expenses, weather, files, and group updates.
      </p>
    </div>
  );
}

function DashboardPreview({ totalSpend }: { totalSpend: number }) {
  return (
    <div className="space-y-4">
      <div className="rounded-[8px] bg-slate-950 p-5 text-white">
        <div className="flex items-center justify-between">
          <p className="text-sm text-white/70">Active trip</p>
          <ShieldCheck className="h-5 w-5 text-cyan-300" />
        </div>
        <h2 className="mt-3 text-xl font-semibold">{demoTrip.name}</h2>
        <p className="mt-1 text-sm text-white/70">{demoTrip.destination}</p>
        <div className="mt-5 flex -space-x-2">
          {demoTrip.members.slice(0, 6).map((member) => (
            <Avatar key={member.id} person={member} size="sm" />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Metric label="Days" value={demoTrip.days.length.toString()} />
        <Metric label="People" value={demoTrip.members.length.toString()} />
        <Metric label="Spend" value={`$${totalSpend}`} />
        <Metric label="Invite" value={demoTrip.inviteCode} />
      </div>
    </div>
  );
}

function TripHeader({
  selectedDay,
  user,
  onSignOut,
}: {
  selectedDay: TripDay;
  user: User;
  onSignOut: () => void;
}) {
  const displayName = user.user_metadata?.full_name ?? user.email ?? "Trip mate";

  return (
    <header className="sticky top-0 z-20 border-b border-white/70 bg-[#f7f5ef]/90 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase text-slate-500">{demoTrip.dates}</p>
          <h2 className="truncate text-xl font-semibold text-slate-950">{demoTrip.name}</h2>
          <div className="mt-1 flex items-center gap-1 text-sm text-slate-600">
            <MapPin className="h-4 w-4 text-cyan-700" />
            <span className="truncate">{demoTrip.destination}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden max-w-40 truncate rounded-[8px] bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm md:block">
            {displayName}
          </div>
          <div className="hidden -space-x-2 sm:flex">
            {demoTrip.members.slice(0, 4).map((member) => (
              <Avatar key={member.id} person={member} size="sm" />
            ))}
          </div>
          <button
            className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-slate-200 bg-white text-slate-700 shadow-sm"
            aria-label="Trip settings"
          >
            <Settings className="h-5 w-5" />
          </button>
          <button
            onClick={onSignOut}
            className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-slate-200 bg-white text-slate-700 shadow-sm"
            aria-label="Sign out"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
      <div className={`mt-3 rounded-[8px] bg-gradient-to-r ${themeStyles[selectedDay.theme]} p-3 text-white shadow-sm`}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-white/80">{selectedDay.date}</p>
            <p className="mt-1 text-sm font-semibold">{selectedDay.summary}</p>
          </div>
          <CloudSun className="h-6 w-6 shrink-0 text-white/90" />
        </div>
      </div>
    </header>
  );
}

function HomeTab({ selectedDay, pinnedTitle }: { selectedDay: TripDay; pinnedTitle: string }) {
  const nextActivity = demoTrip.activities.find((activity) => activity.dayId === selectedDay.id) ?? demoTrip.activities[0];

  return (
    <div className="space-y-4">
      <SectionTitle eyebrow="Today" title={selectedDay.date} action="Invite" />
      <ActivityFeature activity={nextActivity} />
      <InfoBand
        icon={CloudSun}
        title={nextActivity.weather}
        text={nextActivity.advice}
        tone="sky"
      />
      <InfoBand
        icon={Bell}
        title={pinnedTitle}
        text="Pinned for everyone in the group."
        tone="coral"
      />
      <div className="h-32 lg:hidden" aria-hidden="true" />
      <section className="rounded-[8px] bg-white p-4 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-950">Trip mates</p>
            <p className="text-xs text-slate-500">7 active members and 2 expense-only children</p>
          </div>
          <button className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-slate-950 text-white" aria-label="Add trip mate">
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {demoTrip.members.map((member) => (
            <div key={member.id} className="flex flex-col items-center rounded-[8px] border border-slate-100 bg-slate-50 p-3 text-center">
              <Avatar person={member} size="md" />
              <p className="mt-2 w-full truncate text-xs font-semibold text-slate-800">{member.name}</p>
              <p className="text-[11px] text-slate-500">{member.role}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function PlanTab({
  selectedDay,
  selectedDayId,
  onSelectDay,
  activities,
}: {
  selectedDay: TripDay;
  selectedDayId: string;
  onSelectDay: (dayId: string) => void;
  activities: Activity[];
}) {
  return (
    <div className="space-y-4">
      <SectionTitle eyebrow="Plan" title="Itinerary" action="Add" />
      <div className="scrollbar-hide flex gap-2 overflow-x-auto pb-1">
        {demoTrip.days.map((day) => (
          <button
            key={day.id}
            onClick={() => onSelectDay(day.id)}
            className={`min-w-[116px] rounded-[8px] border p-3 text-left transition ${
              selectedDayId === day.id
                ? "border-slate-950 bg-slate-950 text-white"
                : "border-slate-200 bg-white text-slate-800"
            }`}
          >
            <p className="text-sm font-semibold">{day.label}</p>
            <p className={`mt-1 text-xs ${selectedDayId === day.id ? "text-white/70" : "text-slate-500"}`}>
              {day.date}
            </p>
          </button>
        ))}
      </div>

      <div className={`rounded-[8px] bg-gradient-to-r ${themeStyles[selectedDay.theme]} p-4 text-white`}>
        <p className="text-sm font-semibold">{selectedDay.summary}</p>
        <p className="mt-1 text-xs text-white/80">Theme: {selectedDay.theme}</p>
      </div>

      <div className="space-y-3">
        {activities.map((activity) => (
          <ActivityCard key={activity.id} activity={activity} />
        ))}
      </div>
    </div>
  );
}

function ListsTab({
  mode,
  onModeChange,
}: {
  mode: "personal" | "group";
  onModeChange: (mode: "personal" | "group") => void;
}) {
  const items = mode === "personal" ? demoTrip.personalList : demoTrip.groupList;

  return (
    <div className="space-y-4">
      <SectionTitle eyebrow="Lists" title="Pack and prepare" action="Add" />
      <div className="grid grid-cols-2 rounded-[8px] bg-white p-1 shadow-sm">
        {(["personal", "group"] as const).map((option) => (
          <button
            key={option}
            onClick={() => onModeChange(option)}
            className={`rounded-[7px] px-4 py-2 text-sm font-semibold capitalize ${
              mode === option ? "bg-slate-950 text-white" : "text-slate-600"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-3 rounded-[8px] bg-white p-4 shadow-sm">
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] border ${
                item.done ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 bg-white text-transparent"
              }`}
            >
              <Check className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className={`text-sm font-semibold ${item.done ? "text-slate-400 line-through" : "text-slate-950"}`}>
                {item.title}
              </p>
              {mode === "group" && (
                <p className="mt-1 text-xs text-slate-500">
                  {item.owner ? `Assigned to ${item.owner}` : "Unassigned"} · {item.comments ?? 0} comments
                </p>
              )}
            </div>
            <ChevronRight className="h-5 w-5 text-slate-300" />
          </div>
        ))}
      </div>
    </div>
  );
}

function SplitTab({ totalSpend }: { totalSpend: number }) {
  const [selectedExpenseId, setSelectedExpenseId] = useState(demoTrip.expenses[0].id);
  const maxPaid = Math.max(...demoTrip.members.map((member) => member.paid));
  const selectedExpense =
    demoTrip.expenses.find((expense) => expense.id === selectedExpenseId) ?? demoTrip.expenses[0];
  const selectedParticipantIds =
    selectedExpense.participantIds ?? demoTrip.members.map((member) => member.id);
  const selectedParticipants = demoTrip.members.filter((member) =>
    selectedParticipantIds.includes(member.id),
  );
  const perHeadAmount = selectedExpense.amount / Math.max(selectedParticipants.length, 1);

  return (
    <div className="space-y-4">
      <SectionTitle eyebrow="Split" title="Expenses" action="Add" />
      <section className="rounded-[8px] bg-slate-950 p-5 text-white shadow-sm">
        <p className="text-sm text-white/65">Total trip spend</p>
        <p className="mt-1 text-3xl font-semibold">${totalSpend.toLocaleString()}</p>
        <p className="mt-2 text-sm text-white/65">Including 7 members and 2 expense-only children.</p>
      </section>

      <section className="rounded-[8px] bg-white p-4 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-950">Spending circles</p>
          </div>
          <MoreHorizontal className="h-5 w-5 text-slate-400" />
        </div>
        <div className="grid grid-cols-3 place-items-center gap-4 sm:grid-cols-5">
          {demoTrip.members.map((member) => (
            <ExpenseBubble key={member.id} member={member} maxPaid={maxPaid} />
          ))}
        </div>
      </section>

      <section className="rounded-[8px] bg-white p-4 shadow-sm">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-950">Per-head split</p>
            <p className="mt-1 text-xs text-slate-500">
              {selectedExpense.paidBy} paid ${selectedExpense.amount} for {selectedParticipants.length} people.
            </p>
          </div>
          <div className="rounded-[8px] bg-cyan-50 px-3 py-2 text-right">
            <p className="text-[11px] font-medium text-cyan-700">Each person</p>
            <p className="text-sm font-semibold text-cyan-950">${perHeadAmount.toFixed(2)}</p>
          </div>
        </div>
        <div className="scrollbar-hide mb-4 flex gap-2 overflow-x-auto pb-1">
          {demoTrip.expenses.map((expense) => (
            <button
              key={expense.id}
              onClick={() => setSelectedExpenseId(expense.id)}
              className={`shrink-0 rounded-[8px] border px-3 py-2 text-xs font-semibold ${
                selectedExpenseId === expense.id
                  ? "border-slate-950 bg-slate-950 text-white"
                  : "border-slate-200 bg-white text-slate-600"
              }`}
            >
              {expense.title}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
          {selectedParticipants.map((member) => (
            <PerHeadBubble
              key={member.id}
              member={member}
              amount={perHeadAmount}
              paid={member.id === selectedExpense.paidByPersonId}
            />
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-950">Settle up</h3>
        {demoTrip.settlements.map((settlement) => (
          <div key={settlement.id} className="flex items-center justify-between rounded-[8px] bg-white p-4 shadow-sm">
            <div>
              <p className="text-sm font-semibold text-slate-950">
                {settlement.from} pays {settlement.to}
              </p>
              <p className="text-xs text-slate-500">{settlement.status}</p>
            </div>
            <p className="text-sm font-semibold text-coral">${settlement.amount}</p>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-950">Expenses</h3>
        {demoTrip.expenses.map((expense) => (
          <div key={expense.id} className="rounded-[8px] bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-950">{expense.title}</p>
                <p className="mt-1 text-xs text-slate-500">
                  Paid by {expense.paidBy} · {expense.category} · {expense.date}
                </p>
                <p className="mt-2 text-xs text-slate-500">{expense.participants.join(", ")}</p>
              </div>
              <p className="text-base font-semibold text-slate-950">${expense.amount}</p>
            </div>
            {expense.receipt && (
              <div className="mt-3 inline-flex items-center gap-2 rounded-[8px] bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
                <Paperclip className="h-4 w-4" />
                {expense.receipt}
              </div>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}

function UpdatesTab() {
  return (
    <div className="space-y-4">
      <SectionTitle eyebrow="Updates" title="Announcements" action="Post" />
      {demoTrip.announcements.map((announcement) => (
        <article
          key={announcement.id}
          className={`rounded-[8px] bg-white p-4 shadow-sm ${
            announcement.pinned ? "border border-coral/30" : ""
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                {announcement.pinned && (
                  <span className="rounded-[8px] bg-coral/10 px-2 py-1 text-[11px] font-semibold text-coral">
                    Pinned
                  </span>
                )}
                <p className="text-xs text-slate-500">{announcement.time}</p>
              </div>
              <h3 className="mt-2 text-base font-semibold text-slate-950">{announcement.title}</h3>
            </div>
            <Avatar person={demoTrip.members.find((member) => member.name === announcement.author) ?? demoTrip.members[0]} size="sm" />
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-600">{announcement.body}</p>
          {announcement.attachments?.length ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {announcement.attachments.map((attachment) => (
                <span key={attachment} className="inline-flex items-center gap-2 rounded-[8px] bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
                  <FileText className="h-4 w-4" />
                  {attachment}
                </span>
              ))}
            </div>
          ) : null}
          <div className="mt-4 flex items-center gap-4 text-xs font-medium text-slate-500">
            <span>{announcement.reactions} reactions</span>
            <span className="inline-flex items-center gap-1">
              <MessageCircle className="h-4 w-4" />
              {announcement.comments}
            </span>
          </div>
        </article>
      ))}
    </div>
  );
}

function ActivityFeature({ activity }: { activity: Activity }) {
  return (
    <section className="rounded-[8px] bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-cyan-700">Next activity</p>
          <h3 className="mt-2 text-2xl font-semibold leading-tight text-slate-950">{activity.title}</h3>
          <p className="mt-2 flex items-center gap-1 text-sm text-slate-600">
            <MapPin className="h-4 w-4 text-coral" />
            {activity.location}
          </p>
        </div>
        <div className="rounded-[8px] bg-slate-950 px-3 py-2 text-center text-white">
          <p className="text-sm font-semibold">{activity.time}</p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-600">{activity.note}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Pill icon={MessageCircle} label={`${activity.comments} comments`} />
        <Pill icon={Paperclip} label={`${activity.attachments.length} files`} />
      </div>
    </section>
  );
}

function ActivityCard({ activity }: { activity: Activity }) {
  return (
    <article className="rounded-[8px] bg-white p-4 shadow-sm">
      <div className="flex gap-3">
        <div className="flex w-16 shrink-0 flex-col items-center">
          <span className="rounded-[8px] bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
            {activity.time}
          </span>
          <span className="mt-2 h-full w-px bg-slate-200" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-slate-950">{activity.title}</h3>
              <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                <MapPin className="h-4 w-4 text-cyan-700" />
                {activity.location}
              </p>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-slate-300" />
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-600">{activity.note}</p>
          <div className="mt-3 rounded-[8px] bg-sky-50 p-3">
            <p className="text-xs font-semibold text-sky-800">{activity.weather}</p>
            <p className="mt-1 text-xs leading-5 text-sky-700">{activity.advice}</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Pill icon={CircleDollarSign} label={activity.cost} />
            <Pill icon={MessageCircle} label={`${activity.comments}`} />
            {activity.attachments.length > 0 && <Pill icon={Paperclip} label={`${activity.attachments.length} file`} />}
          </div>
        </div>
      </div>
    </article>
  );
}

function InfoBand({
  icon: Icon,
  title,
  text,
  tone,
}: {
  icon: typeof CloudSun;
  title: string;
  text: string;
  tone: "sky" | "coral";
}) {
  const toneClass =
    tone === "sky"
      ? "bg-sky-50 text-sky-900 border-sky-100"
      : "bg-[#fff0ea] text-slate-900 border-[#ffd0be]";

  return (
    <section className={`rounded-[8px] border p-4 ${toneClass}`}>
      <div className="flex gap-3">
        <Icon className="h-5 w-5 shrink-0" />
        <div>
          <p className="text-sm font-semibold">{title}</p>
          <p className="mt-1 text-sm leading-6 opacity-80">{text}</p>
        </div>
      </div>
    </section>
  );
}

function ExpenseBubble({ member, maxPaid }: { member: Person; maxPaid: number }) {
  const size = useMemo(() => {
    const min = 48;
    const max = 92;
    return Math.round(min + (member.paid / maxPaid) * (max - min));
  }, [member.paid, maxPaid]);

  const statusClass =
    member.status === "receives"
      ? "bg-emerald-500 text-white"
      : member.status === "owes"
        ? "bg-coral text-white"
        : "bg-slate-200 text-slate-800";

  return (
    <div className="flex min-h-[132px] flex-col items-center justify-end text-center">
      <div
        className={`flex items-center justify-center rounded-full font-semibold shadow-sm ${statusClass}`}
        style={{ width: size, height: size }}
        title={`${member.name} paid $${member.paid}`}
      >
        {member.initials}
      </div>
      <p className="mt-2 w-20 truncate text-xs font-semibold text-slate-800">{member.name}</p>
      <p className="text-[11px] text-slate-500">${member.paid} paid</p>
    </div>
  );
}

function PerHeadBubble({
  member,
  amount,
  paid,
}: {
  member: Person;
  amount: number;
  paid: boolean;
}) {
  return (
    <div className="rounded-[8px] border border-slate-100 bg-slate-50 p-3 text-center">
      <div
        className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full text-sm font-semibold shadow-sm ${
          paid ? "bg-slate-950 text-white" : "bg-cyan-700 text-white"
        }`}
      >
        {member.initials}
      </div>
      <p className="mt-2 truncate text-xs font-semibold text-slate-800">{member.name}</p>
      <p className="text-[11px] text-slate-500">${amount.toFixed(2)}</p>
      {paid && (
        <p className="mt-1 rounded-[8px] bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700">
          Paid
        </p>
      )}
    </div>
  );
}

function BottomNavigation({
  activeTab,
  onTabChange,
}: {
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
}) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 shadow-[0_-12px_30px_rgba(15,23,42,0.08)] backdrop-blur lg:hidden">
      <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => onTabChange(tab.key)}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-[8px] text-xs font-semibold ${
                isActive ? "bg-slate-950 text-white" : "text-slate-500"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function SectionTitle({ eyebrow, title, action }: { eyebrow: string; title: string; action: string }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase text-cyan-700">{eyebrow}</p>
        <h2 className="mt-1 text-2xl font-semibold text-slate-950">{title}</h2>
      </div>
      <button className="inline-flex h-10 items-center gap-2 rounded-[8px] bg-slate-950 px-3 text-sm font-semibold text-white">
        <Plus className="h-4 w-4" />
        {action}
      </button>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[8px] bg-white p-4 shadow-sm">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-lg font-semibold text-slate-950">{value}</p>
    </div>
  );
}

function Pill({ icon: Icon, label }: { icon: typeof MessageCircle; label: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-[8px] bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
      <Icon className="h-4 w-4" />
      {label}
    </span>
  );
}

function Avatar({ person, size }: { person: Person; size: "sm" | "md" }) {
  const sizeClass = size === "sm" ? "h-9 w-9 text-xs" : "h-11 w-11 text-sm";
  const bgClass = person.type === "expense_only" ? "bg-amber-200 text-amber-900" : "bg-cyan-700 text-white";

  return (
    <div className={`${sizeClass} ${bgClass} flex shrink-0 items-center justify-center rounded-full border-2 border-white font-semibold`}>
      {person.initials}
    </div>
  );
}
