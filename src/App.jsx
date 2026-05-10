import { useState, useEffect, useMemo, useCallback } from "react";
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const COLORS = {
  teal:      "#0d9488",
  tealLight: "#14b8a6",
  tealDark:  "#0f766e",
  green:     "#166534",
  greenMid:  "#15803d",
  orange:    "#ea580c",
  orangeLight:"#fb923c",
  amber:     "#d97706",
  red:       "#dc2626",
  yellow:    "#ca8a04",
  slate:     "#64748b",
};

const STATUS_COLORS = {
  Active:      { bg: "bg-emerald-100 dark:bg-emerald-900", text: "text-emerald-800 dark:text-emerald-200", dot: "#10b981" },
  Remote:      { bg: "bg-blue-100 dark:bg-blue-900",     text: "text-blue-800 dark:text-blue-200",      dot: "#3b82f6" },
  "On Leave":  { bg: "bg-amber-100 dark:bg-amber-900",   text: "text-amber-800 dark:text-amber-200",    dot: "#f59e0b" },
  "Part-Time": { bg: "bg-purple-100 dark:bg-purple-900", text: "text-purple-800 dark:text-purple-200",  dot: "#a855f7" },
  Terminated:  { bg: "bg-red-100 dark:bg-red-900",       text: "text-red-800 dark:text-red-200",        dot: "#ef4444" },
};

const TASK_PRIORITY_COLORS = {
  High:   { bg: "bg-red-100 dark:bg-red-900",    text: "text-red-700 dark:text-red-200",    dot: "#ef4444" },
  Medium: { bg: "bg-amber-100 dark:bg-amber-900",text: "text-amber-700 dark:text-amber-200",dot: "#f59e0b" },
  Low:    { bg: "bg-green-100 dark:bg-green-900",text: "text-green-700 dark:text-green-200",dot: "#22c55e" },
};

const TASK_STATUS_COLORS = {
  "Not Started": { bg: "bg-slate-100 dark:bg-slate-700",   text: "text-slate-700 dark:text-slate-200" },
  "In Progress":  { bg: "bg-blue-100 dark:bg-blue-900",    text: "text-blue-700 dark:text-blue-200" },
  "Completed":    { bg: "bg-emerald-100 dark:bg-emerald-900", text: "text-emerald-700 dark:text-emerald-200" },
  "Blocked":      { bg: "bg-red-100 dark:bg-red-900",      text: "text-red-700 dark:text-red-200" },
  "On Hold":      { bg: "bg-amber-100 dark:bg-amber-900",  text: "text-amber-700 dark:text-amber-200" },
};

const COACHING_TYPE_COLORS = {
  "Coaching Session":  { bg: "bg-teal-100 dark:bg-teal-900",    text: "text-teal-700 dark:text-teal-200" },
  "Performance Review":{ bg: "bg-blue-100 dark:bg-blue-900",    text: "text-blue-700 dark:text-blue-200" },
  "Win/Recognition":   { bg: "bg-emerald-100 dark:bg-emerald-900", text: "text-emerald-700 dark:text-emerald-200" },
  "Check-In":          { bg: "bg-purple-100 dark:bg-purple-900", text: "text-purple-700 dark:text-purple-200" },
  "Goal Setting":      { bg: "bg-indigo-100 dark:bg-indigo-900", text: "text-indigo-700 dark:text-indigo-200" },
  "Development Plan":  { bg: "bg-cyan-100 dark:bg-cyan-900",    text: "text-cyan-700 dark:text-cyan-200" },
  "Verbal Warning":    { bg: "bg-amber-100 dark:bg-amber-900",  text: "text-amber-700 dark:text-amber-200" },
  "Written Warning":   { bg: "bg-red-100 dark:bg-red-900",      text: "text-red-700 dark:text-red-200" },
};

const TIER_COLORS = {
  "High Potential":    { bg: "bg-emerald-100 dark:bg-emerald-900", text: "text-emerald-700 dark:text-emerald-200" },
  "Solid Performer":   { bg: "bg-blue-100 dark:bg-blue-900",    text: "text-blue-700 dark:text-blue-200" },
  "Needs Development": { bg: "bg-amber-100 dark:bg-amber-900",  text: "text-amber-700 dark:text-amber-200" },
  "On PIP":            { bg: "bg-red-100 dark:bg-red-900",      text: "text-red-700 dark:text-red-200" },
  "New Hire":          { bg: "bg-purple-100 dark:bg-purple-900",text: "text-purple-700 dark:text-purple-200" },
};

const PIP_COLORS = {
  "Not on PIP":     { bg: "bg-slate-100 dark:bg-slate-700",     text: "text-slate-600 dark:text-slate-200" },
  "PIP Active":     { bg: "bg-red-100 dark:bg-red-900",         text: "text-red-700 dark:text-red-200" },
  "PIP Completed":  { bg: "bg-emerald-100 dark:bg-emerald-900", text: "text-emerald-700 dark:text-emerald-200" },
  "PIP Extended":   { bg: "bg-amber-100 dark:bg-amber-900",     text: "text-amber-700 dark:text-amber-200" },
  "Terminated":     { bg: "bg-gray-200 dark:bg-gray-700",       text: "text-gray-600 dark:text-gray-300" },
};

const ATTENDANCE_COLORS = {
  Sick:              { row: "bg-blue-50 dark:bg-blue-950",    badge: "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200" },
  Personal:          { row: "bg-purple-50 dark:bg-purple-950",badge: "bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-200" },
  "No Call No Show": { row: "bg-red-50 dark:bg-red-950",     badge: "bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200" },
  FMLA:              { row: "bg-teal-50 dark:bg-teal-950",   badge: "bg-teal-100 dark:bg-teal-900 text-teal-700 dark:text-teal-200" },
  Bereavement:       { row: "bg-slate-50 dark:bg-slate-800", badge: "bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200" },
  "Jury Duty":       { row: "bg-indigo-50 dark:bg-indigo-950",badge:"bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-200" },
  "Late Arrival":    { row: "bg-amber-50 dark:bg-amber-950", badge: "bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-200" },
  Other:             { row: "bg-gray-50 dark:bg-gray-800",   badge: "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200" },
};

const CHART_COLORS = ["#0d9488","#14b8a6","#ea580c","#166534","#d97706","#3b82f6","#a855f7","#ef4444"];

// ─── SAMPLE DATA ──────────────────────────────────────────────────────────────
const genId = () => Math.random().toString(36).slice(2, 9);

const SAMPLE_EMPLOYEES = [
  { id: genId(), firstName:"Aaliyah",  lastName:"Johnson",  title:"Senior Analyst",       dept:"Operations",   email:"a.johnson@co.com",  phone:"555-0101", startDate:"2022-03-14", status:"Active",     notes:"High performer, ready for stretch assignment." },
  { id: genId(), firstName:"Marcus",   lastName:"Thompson", title:"Project Coordinator",  dept:"Marketing",    email:"m.thompson@co.com", phone:"555-0102", startDate:"2023-07-01", status:"Active",     notes:"" },
  { id: genId(), firstName:"Priya",    lastName:"Patel",    title:"Data Specialist",      dept:"Technology",   email:"p.patel@co.com",    phone:"555-0103", startDate:"2021-11-08", status:"Remote",     notes:"Works PST, very responsive." },
  { id: genId(), firstName:"DeShawn",  lastName:"Williams", title:"Team Lead",            dept:"Customer Svc", email:"d.williams@co.com", phone:"555-0104", startDate:"2020-05-20", status:"Active",     notes:"Mentoring two junior staff." },
  { id: genId(), firstName:"Sofia",    lastName:"Reyes",    title:"HR Generalist",        dept:"HR",           email:"s.reyes@co.com",    phone:"555-0105", startDate:"2023-01-09", status:"Active",     notes:"" },
  { id: genId(), firstName:"Jordan",   lastName:"Kim",      title:"Operations Analyst",   dept:"Operations",   email:"j.kim@co.com",      phone:"555-0106", startDate:"2024-02-26", status:"New Hire",   notes:"Still in onboarding." },
  { id: genId(), firstName:"Tanya",    lastName:"Brooks",   title:"Marketing Specialist", dept:"Marketing",    email:"t.brooks@co.com",   phone:"555-0107", startDate:"2022-08-15", status:"Part-Time",  notes:"2 days remote." },
  { id: genId(), firstName:"Elijah",   lastName:"Carter",   title:"Support Analyst",      dept:"Customer Svc", email:"e.carter@co.com",   phone:"555-0108", startDate:"2021-04-03", status:"On Leave",   notes:"Medical leave until June 30." },
];

function buildSampleData(emps) {
  const names = emps.map(e => `${e.firstName} ${e.lastName}`);
  const [A,B,C,D,E,F,G,H] = names;

  const tasks = [
    { id:genId(), description:"Q2 Performance Report",       assignedTo:A, dueDate:"2025-06-15", priority:"High",   status:"In Progress",  pctDone:60, notes:"Draft due Friday." },
    { id:genId(), description:"Update Onboarding Docs",       assignedTo:B, dueDate:"2025-06-30", priority:"Medium", status:"Not Started",  pctDone:0,  notes:"" },
    { id:genId(), description:"Customer Survey Analysis",     assignedTo:C, dueDate:"2025-06-10", priority:"High",   status:"In Progress",  pctDone:80, notes:"Almost done." },
    { id:genId(), description:"Monthly Newsletter Draft",     assignedTo:B, dueDate:"2025-06-05", priority:"Medium", status:"Completed",    pctDone:100,notes:"Published." },
    { id:genId(), description:"Team Capacity Planning",       assignedTo:D, dueDate:"2025-07-01", priority:"High",   status:"Not Started",  pctDone:0,  notes:"" },
    { id:genId(), description:"PTO Calendar Update",          assignedTo:E, dueDate:"2025-06-01", priority:"Low",    status:"Completed",    pctDone:100,notes:"" },
    { id:genId(), description:"Vendor Contract Review",       assignedTo:A, dueDate:"2025-05-28", priority:"High",   status:"Blocked",      pctDone:30, notes:"Waiting on legal." },
    { id:genId(), description:"Dashboard QA Testing",         assignedTo:C, dueDate:"2025-06-20", priority:"Medium", status:"In Progress",  pctDone:45, notes:"" },
    { id:genId(), description:"Employee Handbook Update",     assignedTo:E, dueDate:"2025-07-15", priority:"Low",    status:"Not Started",  pctDone:0,  notes:"" },
    { id:genId(), description:"New Hire Welcome Kit",         assignedTo:F, dueDate:"2025-05-30", priority:"High",   status:"In Progress",  pctDone:70, notes:"" },
    { id:genId(), description:"Social Media Content Calendar",assignedTo:G, dueDate:"2025-06-25", priority:"Medium", status:"On Hold",      pctDone:20, notes:"Pending brand approval." },
    { id:genId(), description:"Coverage Schedule June",       assignedTo:D, dueDate:"2025-06-01", priority:"High",   status:"Completed",    pctDone:100,notes:"" },
  ];

  const oneOnOnes = [
    { id:genId(), employeeName:A, meetingDate:"2025-05-12", agenda:"Career growth goals, Q2 targets", actionItems:"Share stretch project list by 5/20", followUp:"Review list next meeting", nextMeetingDate:"2025-05-26" },
    { id:genId(), employeeName:B, meetingDate:"2025-05-08", agenda:"Workload check-in, newsletter status", actionItems:"Block time for newsletter draft", followUp:"Send draft by 5/15", nextMeetingDate:"2025-05-22" },
    { id:genId(), employeeName:C, meetingDate:"2025-05-06", agenda:"Survey project timeline, remote work check-in", actionItems:"Send updated timeline", followUp:"", nextMeetingDate:"2025-05-20" },
    { id:genId(), employeeName:D, meetingDate:"2025-05-01", agenda:"Team morale, mentoring update", actionItems:"Schedule intro meeting with junior staff", followUp:"Confirm mentoring pairs", nextMeetingDate:"2025-05-15" },
    { id:genId(), employeeName:E, meetingDate:"2025-04-28", agenda:"HR policy updates, handbook project", actionItems:"Start handbook draft outline", followUp:"Review outline together", nextMeetingDate:"2025-06-01" },
  ];

  const coaching = [
    { id:genId(), employeeName:A, date:"2025-05-10", type:"Win/Recognition",   rating:5, notes:"Exceptional Q1 close — exceeded targets by 22%.", actionPlan:"Nominate for recognition program.", followUpDate:"2025-06-10" },
    { id:genId(), employeeName:B, date:"2025-04-22", type:"Coaching Session",  rating:3, notes:"Newsletter missed two deadlines. Discussed time-blocking strategies.", actionPlan:"Daily check-in for two weeks.", followUpDate:"2025-05-22" },
    { id:genId(), employeeName:C, date:"2025-05-05", type:"Performance Review",rating:4, notes:"Strong technical skills. Communication with stakeholders improving.", actionPlan:"Continue presenting in team meetings.", followUpDate:"2025-08-05" },
    { id:genId(), employeeName:D, date:"2025-04-15", type:"Goal Setting",      rating:4, notes:"Set Q2 goals around team development.", actionPlan:"Provide mentoring resources.", followUpDate:"2025-06-15" },
    { id:genId(), employeeName:E, date:"2025-04-10", type:"Check-In",          rating:4, notes:"Good culture contribution. Policy work on track.", actionPlan:"", followUpDate:"2025-05-30" },
    { id:genId(), employeeName:G, date:"2025-04-18", type:"Verbal Warning",    rating:2, notes:"Three instances of late content delivery without notice.", actionPlan:"Bi-weekly check-ins. Written warning if pattern continues.", followUpDate:"2025-05-18" },
    { id:genId(), employeeName:H, date:"2025-04-05", type:"Development Plan",  rating:3, notes:"Created return-to-work development plan ahead of leave.", actionPlan:"Review upon return.", followUpDate:"2025-07-01" },
    { id:genId(), employeeName:F, date:"2025-05-01", type:"Coaching Session",  rating:3, notes:"Onboarding check-in at day 60.", actionPlan:"Pair with senior mentor.", followUpDate:"2025-05-31" },
  ];

  const development = emps.map((e,i) => {
    const sd = e.startDate || "2023-01-01";
    const start = new Date(sd);
    const addDays = (d,n) => { const x=new Date(d); x.setDate(x.getDate()+n); return x.toISOString().split("T")[0]; };
    const tiers = ["High Potential","Solid Performer","Solid Performer","High Potential","Solid Performer","New Hire","Needs Development","On Leave"];
    const pips  = ["Not on PIP","Not on PIP","Not on PIP","Not on PIP","Not on PIP","Not on PIP","PIP Active","Not on PIP"];
    return {
      id:genId(), employeeName:`${e.firstName} ${e.lastName}`, startDate:sd,
      d30:addDays(start,30), d60:addDays(start,60), d90:addDays(start,90),
      d180:addDays(start,180), d365:addDays(start,365),
      datePresented:"", tier:tiers[i]||"Solid Performer", pipStatus:pips[i]||"Not on PIP",
      goals:"Continue professional development.", devNotes:"",
    };
  });

  const dows = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
  const reasons = ["Sick","Personal","No Call No Show","FMLA","Late Arrival","Sick","Personal","Bereavement"];
  const attendance = [
    { id:genId(), employeeName:B, date:"2025-04-07", dow:"Monday",   time:"",     reason:"No Call No Show", protected:"No",          hoursMissed:8, notes:"No communication." },
    { id:genId(), employeeName:B, date:"2025-04-14", dow:"Monday",   time:"",     reason:"Sick",            protected:"No",          hoursMissed:8, notes:"" },
    { id:genId(), employeeName:B, date:"2025-04-18", dow:"Friday",   time:"",     reason:"Personal",        protected:"No",          hoursMissed:8, notes:"" },
    { id:genId(), employeeName:G, date:"2025-04-28", dow:"Monday",   time:"9:32", reason:"Late Arrival",    protected:"No",          hoursMissed:1.5, notes:"Second late arrival this month." },
    { id:genId(), employeeName:G, date:"2025-05-02", dow:"Friday",   time:"",     reason:"Sick",            protected:"No",          hoursMissed:8, notes:"" },
    { id:genId(), employeeName:D, date:"2025-04-21", dow:"Monday",   time:"",     reason:"Personal",        protected:"No",          hoursMissed:8, notes:"Scheduled in advance." },
    { id:genId(), employeeName:A, date:"2025-05-01", dow:"Thursday", time:"",     reason:"Bereavement",     protected:"Yes-Other Protected", hoursMissed:8, notes:"Family loss." },
    { id:genId(), employeeName:H, date:"2025-04-01", dow:"Tuesday",  time:"",     reason:"FMLA",            protected:"Yes-FMLA",   hoursMissed:8, notes:"Approved FMLA start." },
  ];

  return { tasks, oneOnOnes, coaching, development, attendance };
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const formatDate = (d) => {
  if (!d) return "";
  const dt = new Date(d + "T12:00:00");
  if (isNaN(dt)) return d;
  return dt.toLocaleDateString("en-US", { month:"2-digit", day:"2-digit", year:"numeric" });
};

const addDaysToDate = (dateStr, days) => {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T12:00:00");
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
};

const getDOW = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T12:00:00");
  return ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][d.getDay()];
};

const isOverdue = (dateStr) => {
  if (!dateStr) return false;
  return new Date(dateStr + "T12:00:00") < new Date();
};

// ─── SMALL UI COMPONENTS ──────────────────────────────────────────────────────
const Badge = ({ colorObj, children }) => (
  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${colorObj?.bg || "bg-gray-100"} ${colorObj?.text || "text-gray-700"}`}>
    {children}
  </span>
);

const SectionTitle = ({ icon, title, sub }) => (
  <div className="mb-6">
    <h2 className="text-2xl font-black tracking-tight text-gray-900 dark:text-white flex items-center gap-2">
      <span>{icon}</span> {title}
    </h2>
    {sub && <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{sub}</p>}
  </div>
);

const StatCard = ({ icon, label, value, color, sub }) => (
  <div className={`rounded-2xl p-5 flex items-center gap-4 shadow-sm border border-opacity-20 ${color || "bg-teal-50 dark:bg-teal-900/30 border-teal-200 dark:border-teal-700"}`}>
    <div className="text-3xl">{icon}</div>
    <div>
      <p className="text-xs font-semibold uppercase tracking-widest text-gray-500 dark:text-gray-400">{label}</p>
      <p className="text-3xl font-black text-gray-900 dark:text-white leading-none">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  </div>
);

const Input = ({ label, ...props }) => (
  <div className="flex flex-col gap-1">
    {label && <label className="text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">{label}</label>}
    <input
      className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
      {...props}
    />
  </div>
);

const Select = ({ label, options, colorMap, value, onChange, ...props }) => (
  <div className="flex flex-col gap-1">
    {label && <label className="text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">{label}</label>}
    <select
      value={value} onChange={onChange}
      className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
      {...props}
    >
      <option value="">— Select —</option>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  </div>
);

const Textarea = ({ label, ...props }) => (
  <div className="flex flex-col gap-1">
    {label && <label className="text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">{label}</label>}
    <textarea
      rows={3}
      className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
      {...props}
    />
  </div>
);

const Btn = ({ children, variant="primary", size="md", ...props }) => {
  const base = "inline-flex items-center gap-2 font-semibold rounded-xl transition-all duration-150 focus:outline-none focus:ring-2";
  const variants = {
    primary: "bg-teal-600 hover:bg-teal-700 text-white shadow-sm focus:ring-teal-500",
    secondary: "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus:ring-gray-400",
    danger: "bg-red-600 hover:bg-red-700 text-white focus:ring-red-500",
    ghost: "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 focus:ring-gray-400",
    orange: "bg-orange-600 hover:bg-orange-700 text-white focus:ring-orange-500",
  };
  const sizes = { sm:"px-3 py-1.5 text-xs", md:"px-4 py-2 text-sm", lg:"px-6 py-3 text-base" };
  return <button className={`${base} ${variants[variant]} ${sizes[size]}`} {...props}>{children}</button>;
};

const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={e => e.target===e.currentTarget&&onClose()}>
    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800 sticky top-0 bg-white dark:bg-gray-900 z-10">
        <h3 className="text-lg font-black text-gray-900 dark:text-white">{title}</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-xl font-bold w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">✕</button>
      </div>
      <div className="p-6">{children}</div>
    </div>
  </div>
);

const ConfirmDelete = ({ onConfirm, onCancel }) => (
  <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900 flex items-center justify-center text-red-600 dark:text-red-400 text-xl">🗑</div>
        <h3 className="text-lg font-black text-gray-900 dark:text-white">Delete Record</h3>
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">This will permanently delete this record and cannot be undone.</p>
      <div className="flex justify-end gap-3">
        <Btn variant="secondary" onClick={onCancel}>Cancel</Btn>
        <Btn variant="danger" onClick={onConfirm}>Delete</Btn>
      </div>
    </div>
  </div>
);

const SearchBar = ({ value, onChange, placeholder }) => (
  <div className="relative">
    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
    <input
      value={value} onChange={e=>onChange(e.target.value)}
      placeholder={placeholder||"Search…"}
      className="pl-9 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm w-full focus:outline-none focus:ring-2 focus:ring-teal-500"
    />
  </div>
);

const ColorLegend = ({ items }) => (
  <div className="flex flex-wrap gap-2 mb-5">
    {Object.entries(items).map(([key,c])=>(
      <span key={key} className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${c.bg} ${c.text}`}>
        {key}
      </span>
    ))}
  </div>
);

// ─── TAB: WELCOME ─────────────────────────────────────────────────────────────
function WelcomeTab({ data, setTab, dismissedAlerts, dismissAlert, teamName }) {
  const { employees, tasks, oneOnOnes, coaching, development, attendance } = data;
  const empNames = employees.map(e=>`${e.firstName} ${e.lastName}`);

  const totalEmployees = employees.filter(e=>e.status!=="Terminated").length;
  const openTasks = tasks.filter(t=>t.status!=="Completed").length;
  const today = new Date();
  const weekEnd = new Date(); weekEnd.setDate(today.getDate()+7);
  const upcomingFollowUps = [
    ...coaching.filter(c=>c.followUpDate).map(c=>({ label:`Coaching follow-up: ${c.employeeName}`, date:c.followUpDate })),
    ...oneOnOnes.filter(o=>o.nextMeetingDate).map(o=>({ label:`1:1 with ${o.employeeName}`, date:o.nextMeetingDate })),
    ...development.filter(d=>d.d90).map(d=>({ label:`90-day review: ${d.employeeName}`, date:d.d90 })),
  ].filter(x=>new Date(x.date+"T12:00:00")>=today).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,5);

  const thisWeekFollowUps = upcomingFollowUps.filter(x=>new Date(x.date+"T12:00:00")<=weekEnd).length;
  const attByEmp = {};
  attendance.forEach(a=>{ attByEmp[a.employeeName]=(attByEmp[a.employeeName]||0)+1; });
  const alertEmployees = Object.entries(attByEmp).filter(([,c])=>c>=3).length;

  const alerts = [];
  const overdueCoaching = coaching.filter(c=>c.followUpDate&&isOverdue(c.followUpDate));
  if (overdueCoaching.length) alerts.push({ id:"oc", icon:"🔴", msg:`${overdueCoaching.length} overdue coaching follow-up(s)` });
  const highCallouts = Object.entries(attByEmp).filter(([,c])=>c>=3);
  if (highCallouts.length) alerts.push({ id:"hc", icon:"🟠", msg:`${highCallouts.map(([n])=>n).join(", ")} — 3+ attendance incidents` });
  const thirtyDaysAgo = new Date(); thirtyDaysAgo.setDate(today.getDate()-30);
  empNames.forEach(name=>{
    const lastMeeting = oneOnOnes.filter(o=>o.employeeName===name).sort((a,b)=>b.meetingDate.localeCompare(a.meetingDate))[0];
    if (!lastMeeting || new Date(lastMeeting.meetingDate+"T12:00:00")<thirtyDaysAgo) {
      alerts.push({ id:`no1on1_${name}`, icon:"🟡", msg:`No 1:1 logged for ${name} in 30+ days` });
    }
  });
  const activePIP = development.filter(d=>d.pipStatus==="PIP Active");
  if (activePIP.length) alerts.push({ id:"pip", icon:"🔴", msg:`${activePIP.map(d=>d.employeeName).join(", ")} — Active PIP` });

  const visibleAlerts = alerts.filter(a=>!dismissedAlerts.includes(a.id));

  const tabs = [
    { id:"employees",   icon:"👥", name:"Employee Directory",    desc:"Foundation for everything. Add your team here first." },
    { id:"tasks",       icon:"✅", name:"Task Tracker",           desc:"Assign, track, and manage team tasks with priorities." },
    { id:"oneOnOnes",   icon:"💬", name:"One-on-One Log",         desc:"Document every 1:1 — action items, follow-ups, notes." },
    { id:"coaching",    icon:"📋", name:"Coaching & Performance", desc:"Your paper trail. Wins, warnings, reviews — all logged." },
    { id:"development", icon:"🌱", name:"Employee Development",   desc:"Auto-calculates 30/60/90 milestones from start date." },
    { id:"attendance",  icon:"🕐", name:"Attendance Tracker",     desc:"Spot patterns before they become problems." },
    { id:"dashboard",   icon:"📊", name:"Team Dashboard",         desc:"Auto-calculated metrics. No manual entry required." },
    { id:"charts",      icon:"📈", name:"Charts & Analytics",     desc:"Visual performance trends — live data, all tabs." },
  ];

  return (
    <div className="space-y-8">
      <div className="rounded-2xl bg-gradient-to-br from-teal-600 to-teal-800 dark:from-teal-700 dark:to-teal-900 p-8 text-white shadow-xl">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-4xl font-black tracking-tight">📊 LeadBoard</h1>
            {teamName&&<p className="text-teal-300 text-base font-black mt-1 tracking-wide">{teamName}</p>}
            <p className="text-teal-200 text-lg mt-1 font-medium italic">Lead with proof. Manage with data.</p>
            <p className="text-teal-100 text-sm mt-3 max-w-xl">Your complete management command center. Everything your team needs, documented and tracked — all in one place.</p>
          </div>
          <div className="text-6xl opacity-30 select-none">🏆</div>
        </div>
      </div>

      {visibleAlerts.length > 0 && (
        <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-2xl p-5 space-y-2">
          <p className="font-black text-amber-800 dark:text-amber-300 text-sm uppercase tracking-widest mb-3">🔔 Smart Alerts</p>
          {visibleAlerts.map(a=>(
            <div key={a.id} className="flex items-center justify-between gap-3">
              <p className="text-sm text-amber-900 dark:text-amber-200">{a.icon} {a.msg}</p>
              <button onClick={()=>dismissAlert(a.id)} className="text-xs text-amber-500 hover:text-amber-700 dark:hover:text-amber-300 underline whitespace-nowrap">Dismiss</button>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="👥" label="Total Employees" value={totalEmployees} color="bg-teal-50 dark:bg-teal-900/40 border-teal-200 dark:border-teal-700" />
        <StatCard icon="✅" label="Open Tasks" value={openTasks} color="bg-orange-50 dark:bg-orange-900/30 border-orange-200 dark:border-orange-700" />
        <StatCard icon="📅" label="Follow-Ups This Week" value={thisWeekFollowUps} color="bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-700" />
        <StatCard icon="⚠️" label="Employees With Alerts" value={alertEmployees} color="bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-700" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 shadow-sm">
          <h3 className="font-black text-gray-900 dark:text-white mb-4 flex items-center gap-2">📅 Upcoming Follow-Ups</h3>
          {upcomingFollowUps.length===0 ? (
            <p className="text-sm text-gray-400">No upcoming follow-ups. You're clear! 🎉</p>
          ) : (
            <div className="space-y-3">
              {upcomingFollowUps.map((x,i)=>(
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-900">
                  <div className="w-16 text-center">
                    <p className="text-xs font-black text-teal-600 dark:text-teal-400">{formatDate(x.date)}</p>
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{x.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 shadow-sm">
          <h3 className="font-black text-gray-900 dark:text-white mb-4">🚀 How To Get Started</h3>
          <ol className="space-y-3">
            {[
              ["1","Add employees in the Employee Directory first", "employees"],
              ["2","Employee names auto-populate all dropdowns", null],
              ["3","Use the floating + button to add entries quickly", null],
              ["4","Check the Team Dashboard weekly", "dashboard"],
              ["5","Use Charts & Analytics for visual trends", "charts"],
            ].map(([n,txt,tab])=>(
              <li key={n} className="flex gap-3 items-start">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-teal-600 text-white text-xs font-black flex items-center justify-center mt-0.5">{n}</span>
                {tab ? (
                  <button onClick={()=>setTab(tab)} className="text-sm text-teal-600 dark:text-teal-400 hover:underline text-left">{txt}</button>
                ) : (
                  <p className="text-sm text-gray-700 dark:text-gray-300">{txt}</p>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div>
        <h3 className="font-black text-gray-900 dark:text-white mb-4 text-lg">🗂 What's Inside LeadBoard</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {tabs.map(t=>(
            <button key={t.id} onClick={()=>setTab(t.id)}
              className="text-left p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 hover:border-teal-400 dark:hover:border-teal-600 hover:shadow-md transition-all duration-150 group">
              <div className="text-2xl mb-2">{t.icon}</div>
              <p className="font-black text-gray-900 dark:text-white text-sm group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">{t.name}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{t.desc}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-gradient-to-r from-green-50 to-teal-50 dark:from-green-950 dark:to-teal-950 rounded-2xl p-6 border border-teal-100 dark:border-teal-800">
        <h3 className="font-black text-gray-900 dark:text-white mb-3">💡 Tips & Notes</h3>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {[
            "📅 Dates auto-format as MM/DD/YYYY",
            "💾 Data saves automatically — no manual save needed",
            "🌙 Toggle light/dark mode with the icon top-right",
            "➕ Use the floating + button for quick entry on any tab",
            "🖨️ Print employee summaries from the Coaching tab",
            "🔄 Click Reset in settings to clear sample data",
          ].map((t,i)=>(
            <li key={i} className="text-sm text-gray-700 dark:text-gray-300 flex gap-2">{t}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ─── TAB: EMPLOYEE DIRECTORY ──────────────────────────────────────────────────
function EmployeeTab({ employees, setEmployees }) {
  const [modal, setModal] = useState(null); // null | "add" | {employee}
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const blank = { firstName:"",lastName:"",title:"",dept:"",email:"",phone:"",startDate:"",status:"Active",notes:"" };
  const [form, setForm] = useState(blank);

  const openAdd = () => { setForm(blank); setModal("add"); };
  const openEdit = (emp) => { setForm({...emp}); setModal(emp); };

  const save = () => {
    if (!form.firstName || !form.lastName) return alert("First and last name are required.");
    if (modal==="add") {
      setEmployees(prev=>[...prev, { ...form, id:genId() }]);
    } else {
      setEmployees(prev=>prev.map(e=>e.id===modal.id?{...form,id:e.id}:e));
    }
    setModal(null);
  };
  const remove = (id) => setDeleteTarget(id);
  const confirmDelete = () => { setEmployees(prev=>prev.filter(e=>e.id!==deleteTarget)); setDeleteTarget(null); };

  const filtered = employees.filter(e=>{
    const name = `${e.firstName} ${e.lastName}`.toLowerCase();
    return name.includes(search.toLowerCase()) && (!filterStatus||e.status===filterStatus);
  });

  const active = employees.filter(e=>e.status==="Active").length;
  const remote = employees.filter(e=>e.status==="Remote").length;
  const terminated = employees.filter(e=>e.status==="Terminated").length;

  return (
    <div>
      <SectionTitle icon="👥" title="Employee Directory" sub="The foundation of LeadBoard. Add your team here first — names auto-populate across all tabs." />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon="👤" label="Total Employees" value={employees.length} />
        <StatCard icon="🟢" label="Active" value={active} color="bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-700" />
        <StatCard icon="🌐" label="Remote" value={remote} color="bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-700" />
        <StatCard icon="🚫" label="Terminated" value={terminated} color="bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-700" />
      </div>

      <ColorLegend items={STATUS_COLORS} />

      <div className="flex flex-wrap gap-3 mb-4">
        <div className="flex-1 min-w-[200px]"><SearchBar value={search} onChange={setSearch} placeholder="Search employees…" /></div>
        <select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)}
          className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
          <option value="">All Statuses</option>
          {Object.keys(STATUS_COLORS).map(s=><option key={s} value={s}>{s}</option>)}
        </select>
        <Btn onClick={openAdd} data-quick-add>➕ Add Employee</Btn>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800 text-left">
              {["Name","Title","Department","Email","Start Date","Status",""].map(h=>(
                <th key={h} className="px-4 py-3 text-xs font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
            {filtered.length===0 && (
              <tr><td colSpan={7} className="px-4 py-12 text-center"><p className="text-gray-500 dark:text-gray-400 font-semibold">No employees found.</p><p className="text-sm text-gray-400 mt-1">Click <span className="font-bold text-teal-600">➕ Add Employee</span> above to add your first team member.</p></td></tr>
            )}
            {filtered.map(e=>(
              <tr key={e.id} className="bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">{e.firstName} {e.lastName}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{e.title}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{e.dept}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{e.email}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{formatDate(e.startDate)}</td>
                <td className="px-4 py-3"><Badge colorObj={STATUS_COLORS[e.status]}>{e.status}</Badge></td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <Btn size="sm" variant="secondary" onClick={()=>openEdit(e)}>✏️ Edit</Btn>
                    <Btn size="sm" variant="danger" onClick={()=>remove(e.id)}>🗑</Btn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {deleteTarget&&<ConfirmDelete onConfirm={confirmDelete} onCancel={()=>setDeleteTarget(null)}/>}
      {modal && (
        <Modal title={modal==="add"?"Add Employee":"Edit Employee"} onClose={()=>setModal(null)}>
          <div className="grid grid-cols-2 gap-4">
            <Input label="First Name *" value={form.firstName} onChange={e=>setForm(p=>({...p,firstName:e.target.value}))} />
            <Input label="Last Name *" value={form.lastName} onChange={e=>setForm(p=>({...p,lastName:e.target.value}))} />
            <Input label="Job Title" value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))} />
            <Input label="Department" value={form.dept} onChange={e=>setForm(p=>({...p,dept:e.target.value}))} />
            <Input label="Email" type="email" value={form.email} onChange={e=>setForm(p=>({...p,email:e.target.value}))} />
            <Input label="Phone" value={form.phone} onChange={e=>setForm(p=>({...p,phone:e.target.value}))} />
            <Input label="Start Date" type="date" value={form.startDate} onChange={e=>setForm(p=>({...p,startDate:e.target.value}))} />
            <Select label="Status" options={Object.keys(STATUS_COLORS)} value={form.status} onChange={e=>setForm(p=>({...p,status:e.target.value}))} />
            <div className="col-span-2"><Textarea label="Notes" value={form.notes} onChange={e=>setForm(p=>({...p,notes:e.target.value}))} /></div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Btn variant="secondary" onClick={()=>setModal(null)}>Cancel</Btn>
            <Btn onClick={save}>Save Employee</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── TAB: TASK TRACKER ────────────────────────────────────────────────────────
function TaskTab({ tasks, setTasks, empNames }) {
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterPriority, setFilterPriority] = useState("");
  const blank = { description:"",assignedTo:"",dueDate:"",priority:"Medium",status:"Not Started",pctDone:0,notes:"" };
  const [form, setForm] = useState(blank);

  const save = () => {
    if (!form.description) return alert("Task description is required.");
    if (modal==="add") setTasks(p=>[...p,{...form,id:genId()}]);
    else setTasks(p=>p.map(t=>t.id===modal.id?{...form,id:t.id}:t));
    setModal(null);
  };
  const remove = (id) => setDeleteTarget(id);
  const confirmDelete = () => { setTasks(p=>p.filter(t=>t.id!==deleteTarget)); setDeleteTarget(null); };

  const filtered = tasks.filter(t=>
    (t.description+t.assignedTo).toLowerCase().includes(search.toLowerCase()) &&
    (!filterStatus||t.status===filterStatus) &&
    (!filterPriority||t.priority===filterPriority)
  );

  const completed = tasks.filter(t=>t.status==="Completed").length;
  const inProgress = tasks.filter(t=>t.status==="In Progress").length;
  const highPri = tasks.filter(t=>t.priority==="High").length;

  return (
    <div>
      <SectionTitle icon="✅" title="Task Tracker" sub="Assign and track team tasks. Know exactly who owns what and where it stands." />
      <div className="grid grid-cols-3 gap-4 mb-6">
        <StatCard icon="✅" label="Completed" value={completed} color="bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200" />
        <StatCard icon="⚡" label="In Progress" value={inProgress} color="bg-blue-50 dark:bg-blue-900/30 border-blue-200" />
        <StatCard icon="🔴" label="High Priority" value={highPri} color="bg-red-50 dark:bg-red-900/30 border-red-200" />
      </div>
      <div className="mb-4">
        <p className="text-xs font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-2">Priority</p>
        <ColorLegend items={TASK_PRIORITY_COLORS} />
        <p className="text-xs font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-2 mt-3">Status</p>
        <ColorLegend items={TASK_STATUS_COLORS} />
      </div>
      <div className="flex flex-wrap gap-3 mb-4">
        <div className="flex-1 min-w-[200px]"><SearchBar value={search} onChange={setSearch} placeholder="Search tasks or employee…" /></div>
        <select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)} className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
          <option value="">All Statuses</option>
          {Object.keys(TASK_STATUS_COLORS).map(s=><option key={s}>{s}</option>)}
        </select>
        <select value={filterPriority} onChange={e=>setFilterPriority(e.target.value)} className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
          <option value="">All Priorities</option>
          {Object.keys(TASK_PRIORITY_COLORS).map(p=><option key={p}>{p}</option>)}
        </select>
        <Btn onClick={()=>{setForm(blank);setModal("add");}} data-quick-add>➕ Add Task</Btn>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800 text-left">
              {["Task","Assigned To","Due Date","Priority","Status","% Done",""].map(h=>(
                <th key={h} className="px-4 py-3 text-xs font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
            {filtered.length===0&&<tr><td colSpan={7} className="px-4 py-12 text-center"><p className="text-gray-500 dark:text-gray-400 font-semibold">No tasks found.</p><p className="text-sm text-gray-400 mt-1">Click <span className="font-bold text-teal-600">➕ Add Task</span> to assign your first task.</p></td></tr>}
            {filtered.map(t=>(
              <tr key={t.id} className="bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <td className="px-4 py-3 font-medium text-gray-900 dark:text-white max-w-[200px]">
                  <p className="truncate">{t.description}</p>
                  {t.notes&&<p className="text-xs text-gray-400 truncate">{t.notes}</p>}
                </td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{t.assignedTo}</td>
                <td className={`px-4 py-3 text-sm font-medium ${isOverdue(t.dueDate)&&t.status!=="Completed"?"text-red-600 dark:text-red-400":"text-gray-600 dark:text-gray-400"}`}>{formatDate(t.dueDate)}</td>
                <td className="px-4 py-3"><Badge colorObj={TASK_PRIORITY_COLORS[t.priority]}>{t.priority}</Badge></td>
                <td className="px-4 py-3"><Badge colorObj={TASK_STATUS_COLORS[t.status]}>{t.status}</Badge></td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div className="h-2 rounded-full bg-teal-500 transition-all" style={{width:`${t.pctDone}%`}}/>
                    </div>
                    <span className="text-xs font-bold text-gray-600 dark:text-gray-400">{t.pctDone}%</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <Btn size="sm" variant="secondary" onClick={()=>{setForm({...t});setModal(t);}}>✏️</Btn>
                    <Btn size="sm" variant="danger" onClick={()=>remove(t.id)}>🗑</Btn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {deleteTarget&&<ConfirmDelete onConfirm={confirmDelete} onCancel={()=>setDeleteTarget(null)}/>}
      {modal&&(
        <Modal title={modal==="add"?"Add Task":"Edit Task"} onClose={()=>setModal(null)}>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2"><Input label="Task Description *" value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))} /></div>
            <Select label="Assigned To" options={empNames} value={form.assignedTo} onChange={e=>setForm(p=>({...p,assignedTo:e.target.value}))} />
            <Input label="Due Date" type="date" value={form.dueDate} onChange={e=>setForm(p=>({...p,dueDate:e.target.value}))} />
            <Select label="Priority" options={["High","Medium","Low"]} value={form.priority} onChange={e=>setForm(p=>({...p,priority:e.target.value}))} />
            <Select label="Status" options={Object.keys(TASK_STATUS_COLORS)} value={form.status} onChange={e=>setForm(p=>({...p,status:e.target.value}))} />
            <div className="col-span-2">
              <Input label="% Done (0–100)" type="number" min={0} max={100} value={form.pctDone} onChange={e=>setForm(p=>({...p,pctDone:parseInt(e.target.value)||0}))} />
            </div>
            <div className="col-span-2"><Textarea label="Notes" value={form.notes} onChange={e=>setForm(p=>({...p,notes:e.target.value}))} /></div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Btn variant="secondary" onClick={()=>setModal(null)}>Cancel</Btn>
            <Btn onClick={save}>Save Task</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── TAB: ONE-ON-ONES ─────────────────────────────────────────────────────────
function OneOnOneTab({ oneOnOnes, setOneOnOnes, empNames }) {
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [search, setSearch] = useState("");
  const [filterEmp, setFilterEmp] = useState("");
  const blank = { employeeName:"",meetingDate:"",agenda:"",actionItems:"",followUp:"",nextMeetingDate:"" };
  const [form, setForm] = useState(blank);

  const save = ()=>{
    if (!form.employeeName) return alert("Select an employee.");
    if (modal==="add") setOneOnOnes(p=>[...p,{...form,id:genId()}]);
    else setOneOnOnes(p=>p.map(o=>o.id===modal.id?{...form,id:o.id}:o));
    setModal(null);
  };
  const remove = (id) => setDeleteTarget(id);
  const confirmDelete = () => { setOneOnOnes(p=>p.filter(o=>o.id!==deleteTarget)); setDeleteTarget(null); };

  const filtered = oneOnOnes.filter(o=>
    (o.employeeName+o.agenda).toLowerCase().includes(search.toLowerCase()) &&
    (!filterEmp||o.employeeName===filterEmp)
  ).sort((a,b)=>b.meetingDate.localeCompare(a.meetingDate));

  return (
    <div>
      <SectionTitle icon="💬" title="One-on-One Log" sub="Document every 1:1 meeting. Never lose track of action items or commitments." />
      <div className="grid grid-cols-2 gap-4 mb-6">
        <StatCard icon="📝" label="Total Meetings Logged" value={oneOnOnes.length} />
        <StatCard icon="📅" label="Upcoming Next Meetings" value={oneOnOnes.filter(o=>o.nextMeetingDate&&!isOverdue(o.nextMeetingDate)).length} color="bg-blue-50 dark:bg-blue-900/30 border-blue-200" />
      </div>
      <div className="flex flex-wrap gap-3 mb-4">
        <div className="flex-1 min-w-[200px]"><SearchBar value={search} onChange={setSearch} placeholder="Search meetings or topics…" /></div>
        <select value={filterEmp} onChange={e=>setFilterEmp(e.target.value)} className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm px-3 py-2 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500">
          <option value="">All Employees</option>
          {empNames.map(n=><option key={n}>{n}</option>)}
        </select>
        <Btn onClick={()=>{setForm(blank);setModal("add");}} data-quick-add>➕ Add 1:1</Btn>
      </div>
      <div className="space-y-4">
        {filtered.length===0&&<div className="text-center py-12"><p className="text-gray-500 dark:text-gray-400 font-semibold">No 1:1 meetings logged yet.</p><p className="text-sm text-gray-400 mt-1">Click <span className="font-bold text-teal-600">➕ Add 1:1</span> to document your first meeting.</p></div>}
        {filtered.map(o=>(
          <div key={o.id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div>
                <p className="font-black text-gray-900 dark:text-white">{o.employeeName}</p>
                <p className="text-sm text-teal-600 dark:text-teal-400 font-semibold">{formatDate(o.meetingDate)}</p>
              </div>
              {o.nextMeetingDate&&(
                <div className="text-right">
                  <p className={`text-xs uppercase tracking-wide font-semibold ${isOverdue(o.nextMeetingDate)?"text-red-500":"text-gray-400"}`}>{isOverdue(o.nextMeetingDate)?"Last Meeting":"Next Meeting"}</p>
                  <p className={`text-sm font-bold ${isOverdue(o.nextMeetingDate)?"text-red-500":"text-emerald-600 dark:text-emerald-400"}`}>{formatDate(o.nextMeetingDate)}</p>
                </div>
              )}
            </div>
            {o.agenda&&<div className="mt-3"><p className="text-xs font-black text-gray-400 uppercase tracking-wide mb-1">Agenda / Topics</p><p className="text-sm text-gray-700 dark:text-gray-300">{o.agenda}</p></div>}
            {o.actionItems&&<div className="mt-2"><p className="text-xs font-black text-orange-500 uppercase tracking-wide mb-1">Action Items</p><p className="text-sm text-gray-700 dark:text-gray-300">{o.actionItems}</p></div>}
            {o.followUp&&<div className="mt-2"><p className="text-xs font-black text-gray-400 uppercase tracking-wide mb-1">Follow-Up Notes</p><p className="text-sm text-gray-700 dark:text-gray-300">{o.followUp}</p></div>}
            <div className="flex gap-2 mt-4">
              <Btn size="sm" variant="secondary" onClick={()=>{setForm({...o});setModal(o);}}>✏️ Edit</Btn>
              <Btn size="sm" variant="danger" onClick={()=>remove(o.id)}>🗑 Delete</Btn>
            </div>
          </div>
        ))}
      </div>
      {deleteTarget&&<ConfirmDelete onConfirm={confirmDelete} onCancel={()=>setDeleteTarget(null)}/>}
      {modal&&(
        <Modal title={modal==="add"?"Add 1:1 Meeting":"Edit 1:1 Meeting"} onClose={()=>setModal(null)}>
          <div className="grid grid-cols-2 gap-4">
            <Select label="Employee Name *" options={empNames} value={form.employeeName} onChange={e=>setForm(p=>({...p,employeeName:e.target.value}))} />
            <Input label="Meeting Date" type="date" value={form.meetingDate} onChange={e=>setForm(p=>({...p,meetingDate:e.target.value}))} />
            <div className="col-span-2"><Textarea label="Agenda / Topics" value={form.agenda} onChange={e=>setForm(p=>({...p,agenda:e.target.value}))} /></div>
            <div className="col-span-2"><Textarea label="Action Items" value={form.actionItems} onChange={e=>setForm(p=>({...p,actionItems:e.target.value}))} /></div>
            <div className="col-span-2"><Textarea label="Follow-Up Notes" value={form.followUp} onChange={e=>setForm(p=>({...p,followUp:e.target.value}))} /></div>
            <Input label="Next Meeting Date" type="date" value={form.nextMeetingDate} onChange={e=>setForm(p=>({...p,nextMeetingDate:e.target.value}))} />
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Btn variant="secondary" onClick={()=>setModal(null)}>Cancel</Btn>
            <Btn onClick={save}>Save Meeting</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── TAB: COACHING & PERFORMANCE ─────────────────────────────────────────────
function CoachingTab({ coaching, setCoaching, empNames, employees, tasks, attendance, oneOnOnes, development }) {
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterEmp, setFilterEmp] = useState("");
  const [printEmp, setPrintEmp] = useState(null);
  const blank = { employeeName:"",date:"",type:"Coaching Session",rating:3,notes:"",actionPlan:"",followUpDate:"" };
  const [form, setForm] = useState(blank);

  const save = ()=>{
    if (!form.employeeName) return alert("Select an employee.");
    if (modal==="add") setCoaching(p=>[...p,{...form,id:genId()}]);
    else setCoaching(p=>p.map(c=>c.id===modal.id?{...form,id:c.id}:c));
    setModal(null);
  };
  const remove = (id) => setDeleteTarget(id);
  const confirmDelete = () => { setCoaching(p=>p.filter(c=>c.id!==deleteTarget)); setDeleteTarget(null); };

  const filtered = coaching.filter(c=>
    (c.employeeName+c.notes).toLowerCase().includes(search.toLowerCase()) &&
    (!filterType||c.type===filterType) &&
    (!filterEmp||c.employeeName===filterEmp)
  ).sort((a,b)=>b.date.localeCompare(a.date));

  const wins = coaching.filter(c=>c.type==="Win/Recognition").length;
  const sessions = coaching.filter(c=>c.type==="Coaching Session").length;
  const warnings = coaching.filter(c=>c.type==="Verbal Warning"||c.type==="Written Warning").length;

  const PrintSummary = ({ empName }) => {
    const emp = employees.find(e=>`${e.firstName} ${e.lastName}`===empName);
    const empTasks = tasks.filter(t=>t.assignedTo===empName);
    const empCoaching = coaching.filter(c=>c.employeeName===empName).sort((a,b)=>b.date.localeCompare(a.date));
    const empAttendance = attendance.filter(a=>a.employeeName===empName);
    const empDev = development.find(d=>d.employeeName===empName);
    const lastCoaching = empCoaching[0];

    return (
      <div className="space-y-6">
        <div className="bg-teal-600 text-white rounded-xl p-5">
          <h2 className="text-2xl font-black">{empName}</h2>
          <p className="text-teal-200">{emp?.title} · {emp?.dept}</p>
          <p className="text-teal-200 text-sm">Start Date: {formatDate(emp?.startDate)}</p>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
            <p className="font-black text-gray-500 uppercase text-xs mb-2">Tasks</p>
            <p>Open: {empTasks.filter(t=>t.status!=="Completed").length}</p>
            <p>Completed: {empTasks.filter(t=>t.status==="Completed").length}</p>
          </div>
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
            <p className="font-black text-gray-500 uppercase text-xs mb-2">Attendance</p>
            <p>Total incidents: {empAttendance.length}</p>
          </div>
          {empDev&&<div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
            <p className="font-black text-gray-500 uppercase text-xs mb-2">Development</p>
            <p>Tier: {empDev.tier}</p>
            <p>PIP: {empDev.pipStatus}</p>
          </div>}
          {lastCoaching&&<div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
            <p className="font-black text-gray-500 uppercase text-xs mb-2">Last Coaching</p>
            <p>{lastCoaching.type}</p>
            <p>Rating: {"⭐".repeat(lastCoaching.rating)}</p>
          </div>}
        </div>
        <div>
          <p className="font-black text-gray-700 dark:text-gray-300 mb-3">Coaching History ({empCoaching.length} entries)</p>
          {empCoaching.slice(0,5).map(c=>(
            <div key={c.id} className="border-l-4 border-teal-500 pl-4 mb-3">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge colorObj={COACHING_TYPE_COLORS[c.type]}>{c.type}</Badge>
                <span className="text-xs text-gray-400">{formatDate(c.date)}</span>
                <span className="text-xs">{"⭐".repeat(c.rating)}</span>
              </div>
              <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">{c.notes}</p>
              {c.actionPlan&&<p className="text-xs text-orange-600 dark:text-orange-400 mt-1">Action: {c.actionPlan}</p>}
            </div>
          ))}
        </div>
        <div className="flex justify-end gap-3">
          <Btn variant="secondary" onClick={()=>setPrintEmp(null)}>Close</Btn>
          <Btn variant="orange" onClick={()=>window.print()}>🖨️ Print</Btn>
        </div>
      </div>
    );
  };

  return (
    <div>
      <SectionTitle icon="📋" title="Coaching & Performance" sub="Your paper trail. Log every coaching session, warning, recognition, and review. This is your proof." />
      <div className="grid grid-cols-3 gap-4 mb-6">
        <StatCard icon="🏆" label="Wins / Recognitions" value={wins} color="bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200" />
        <StatCard icon="💬" label="Coaching Sessions" value={sessions} />
        <StatCard icon="⚠️" label="Total Warnings" value={warnings} color="bg-red-50 dark:bg-red-900/30 border-red-200" />
      </div>
      <ColorLegend items={COACHING_TYPE_COLORS} />
      <div className="flex flex-wrap gap-3 mb-4">
        <div className="flex-1 min-w-[200px]"><SearchBar value={search} onChange={setSearch} placeholder="Search coaching notes…" /></div>
        <select value={filterEmp} onChange={e=>setFilterEmp(e.target.value)} className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm px-3 py-2 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500">
          <option value="">All Employees</option>
          {empNames.map(n=><option key={n}>{n}</option>)}
        </select>
        <select value={filterType} onChange={e=>setFilterType(e.target.value)} className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm px-3 py-2 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500">
          <option value="">All Types</option>
          {Object.keys(COACHING_TYPE_COLORS).map(t=><option key={t}>{t}</option>)}
        </select>
        <Btn onClick={()=>{setForm(blank);setModal("add");}} data-quick-add>➕ Add Entry</Btn>
      </div>
      <div className="space-y-4">
        {filtered.length===0&&<div className="text-center py-12"><p className="text-gray-500 dark:text-gray-400 font-semibold">No coaching entries logged yet.</p><p className="text-sm text-gray-400 mt-1">Click <span className="font-bold text-teal-600">➕ Add Entry</span> to log your first coaching session, win, or warning.</p></div>}
        {filtered.map(c=>(
          <div key={c.id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 shadow-sm">
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3 flex-wrap">
                <p className="font-black text-gray-900 dark:text-white">{c.employeeName}</p>
                <Badge colorObj={COACHING_TYPE_COLORS[c.type]}>{c.type}</Badge>
                <span className="text-sm text-gray-400">{formatDate(c.date)}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-lg">{"⭐".repeat(c.rating)}</span>
              </div>
            </div>
            {c.notes&&<p className="text-sm text-gray-700 dark:text-gray-300 mt-3">{c.notes}</p>}
            {c.actionPlan&&(
              <div className="mt-2 p-3 bg-orange-50 dark:bg-orange-950 rounded-xl">
                <p className="text-xs font-black text-orange-600 dark:text-orange-400 uppercase tracking-wide mb-1">Action Plan</p>
                <p className="text-sm text-orange-800 dark:text-orange-200">{c.actionPlan}</p>
              </div>
            )}
            {c.followUpDate&&(
              <p className="text-xs mt-2">
                <span className={isOverdue(c.followUpDate)?"text-red-500 font-black uppercase tracking-wide":"text-gray-400"}>{isOverdue(c.followUpDate)?"⚠️ Overdue Follow-up":"Follow-up"}: </span>
                <span className={isOverdue(c.followUpDate)?"text-red-500 font-bold":"text-teal-600 dark:text-teal-400 font-semibold"}>{formatDate(c.followUpDate)}</span>
              </p>
            )}
            <div className="flex gap-2 mt-4">
              <Btn size="sm" variant="secondary" onClick={()=>{setForm({...c});setModal(c);}}>✏️ Edit</Btn>
              <Btn size="sm" variant="danger" onClick={()=>remove(c.id)}>🗑</Btn>
              <Btn size="sm" variant="orange" onClick={()=>setPrintEmp(c.employeeName)}>🖨️ Print Summary</Btn>
            </div>
          </div>
        ))}
      </div>
      {deleteTarget&&<ConfirmDelete onConfirm={confirmDelete} onCancel={()=>setDeleteTarget(null)}/>}
      {modal&&(
        <Modal title={modal==="add"?"Add Coaching Entry":"Edit Coaching Entry"} onClose={()=>setModal(null)}>
          <div className="grid grid-cols-2 gap-4">
            <Select label="Employee Name *" options={empNames} value={form.employeeName} onChange={e=>setForm(p=>({...p,employeeName:e.target.value}))} />
            <Input label="Date" type="date" value={form.date} onChange={e=>setForm(p=>({...p,date:e.target.value}))} />
            <Select label="Type" options={Object.keys(COACHING_TYPE_COLORS)} value={form.type} onChange={e=>setForm(p=>({...p,type:e.target.value}))} />
            <div>
              <label className="text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide block mb-1">Rating (1–5)</label>
              <input type="range" min={1} max={5} value={form.rating} onChange={e=>setForm(p=>({...p,rating:parseInt(e.target.value)}))} className="w-full accent-teal-600" />
              <p className="text-center text-lg mt-1">{"⭐".repeat(form.rating)} ({form.rating}/5)</p>
            </div>
            <div className="col-span-2"><Textarea label="Notes / Observations" value={form.notes} onChange={e=>setForm(p=>({...p,notes:e.target.value}))} /></div>
            <div className="col-span-2"><Textarea label="Action Plan / Goals" value={form.actionPlan} onChange={e=>setForm(p=>({...p,actionPlan:e.target.value}))} /></div>
            <Input label="Follow-Up Date" type="date" value={form.followUpDate} onChange={e=>setForm(p=>({...p,followUpDate:e.target.value}))} />
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Btn variant="secondary" onClick={()=>setModal(null)}>Cancel</Btn>
            <Btn onClick={save}>Save Entry</Btn>
          </div>
        </Modal>
      )}
      {printEmp&&(
        <Modal title={`📋 Employee Summary — ${printEmp}`} onClose={()=>setPrintEmp(null)}>
          <PrintSummary empName={printEmp} />
        </Modal>
      )}
    </div>
  );
}

// ─── TAB: DEVELOPMENT ─────────────────────────────────────────────────────────
function DevelopmentTab({ development, setDevelopment, empNames, employees }) {
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [search, setSearch] = useState("");
  const blank = { employeeName:"",startDate:"",datePresented:"",tier:"New Hire",pipStatus:"Not on PIP",goals:"",devNotes:"" };
  const [form, setForm] = useState(blank);

  const calcDates = (sd) => ({
    d30: addDaysToDate(sd,30), d60: addDaysToDate(sd,60), d90: addDaysToDate(sd,90),
    d180: addDaysToDate(sd,180), d365: addDaysToDate(sd,365),
  });

  const save = ()=>{
    if (!form.employeeName) return alert("Select an employee.");
    const dates = calcDates(form.startDate);
    const entry = { ...form, ...dates, id: modal==="add"?genId():modal.id };
    if (modal==="add") setDevelopment(p=>[...p,entry]);
    else setDevelopment(p=>p.map(d=>d.id===modal.id?entry:d));
    setModal(null);
  };
  const remove = (id) => setDeleteTarget(id);
  const confirmDelete = () => { setDevelopment(p=>p.filter(d=>d.id!==deleteTarget)); setDeleteTarget(null); };

  const filtered = development.filter(d=>
    d.employeeName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <SectionTitle icon="🌱" title="Employee Development" sub="Track every employee's growth journey. Milestone dates auto-calculate from start date." />
      <div className="mb-4">
        <p className="text-xs font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-2">Tier</p>
        <ColorLegend items={TIER_COLORS} />
        <p className="text-xs font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-2 mt-3">PIP Status</p>
        <ColorLegend items={PIP_COLORS} />
      </div>
      <div className="flex flex-wrap gap-3 mb-4">
        <div className="flex-1 min-w-[200px]"><SearchBar value={search} onChange={setSearch} placeholder="Search employees…" /></div>
        <Btn onClick={()=>{setForm(blank);setModal("add");}} data-quick-add>➕ Add Development Record</Btn>
      </div>
      <div className="space-y-4">
        {filtered.length===0&&<div className="text-center py-12"><p className="text-gray-500 dark:text-gray-400 font-semibold">No development records yet.</p><p className="text-sm text-gray-400 mt-1">Click <span className="font-bold text-teal-600">➕ Add Development Record</span> to track an employee's growth milestones.</p></div>}
        {filtered.map(d=>(
          <div key={d.id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 shadow-sm">
            <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
              <div>
                <p className="font-black text-gray-900 dark:text-white text-lg">{d.employeeName}</p>
                <p className="text-sm text-gray-400">Start: {formatDate(d.startDate)}</p>
              </div>
              <div className="flex gap-2 flex-wrap">
                <Badge colorObj={TIER_COLORS[d.tier]}>{d.tier}</Badge>
                <Badge colorObj={PIP_COLORS[d.pipStatus]}>{d.pipStatus}</Badge>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-4">
              {[["30-Day",d.d30],["60-Day",d.d60],["90-Day",d.d90],["6-Month",d.d180],["12-Month",d.d365]].map(([label,date])=>(
                <div key={label} className={`rounded-xl p-3 text-center border ${isOverdue(date)?"border-red-200 bg-red-50 dark:bg-red-950 dark:border-red-800":"border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800"}`}>
                  <p className={`text-xs font-black uppercase ${isOverdue(date)?"text-red-500":"text-gray-500 dark:text-gray-400"}`}>{label}{isOverdue(date)?" ⚠️":""}</p>
                  <p className={`text-sm font-bold mt-1 ${isOverdue(date)?"text-red-600 dark:text-red-400":"text-teal-600 dark:text-teal-400"}`}>{formatDate(date)}</p>
                </div>
              ))}
            </div>
            {d.goals&&<p className="text-sm text-gray-700 dark:text-gray-300 mb-2"><span className="font-bold text-gray-500">Goals:</span> {d.goals}</p>}
            {d.devNotes&&<p className="text-sm text-gray-700 dark:text-gray-300 mb-2"><span className="font-bold text-gray-500">Notes:</span> {d.devNotes}</p>}
            {d.datePresented&&<p className="text-xs text-gray-400">Presented to employee: {formatDate(d.datePresented)}</p>}
            <div className="flex gap-2 mt-3">
              <Btn size="sm" variant="secondary" onClick={()=>{setForm({...d});setModal(d);}}>✏️ Edit</Btn>
              <Btn size="sm" variant="danger" onClick={()=>remove(d.id)}>🗑</Btn>
            </div>
          </div>
        ))}
      </div>
      {deleteTarget&&<ConfirmDelete onConfirm={confirmDelete} onCancel={()=>setDeleteTarget(null)}/>}
      {modal&&(
        <Modal title={modal==="add"?"Add Development Record":"Edit Development Record"} onClose={()=>setModal(null)}>
          <div className="grid grid-cols-2 gap-4">
            <Select label="Employee Name *" options={empNames} value={form.employeeName} onChange={e=>{
              const name=e.target.value;
              const emp=employees.find(x=>`${x.firstName} ${x.lastName}`===name);
              setForm(p=>({...p,employeeName:name,startDate:emp?.startDate||p.startDate}));
            }} />
            <Input label="Start Date" type="date" value={form.startDate} onChange={e=>setForm(p=>({...p,startDate:e.target.value}))} />
            {form.startDate&&(
              <div className="col-span-2 grid grid-cols-5 gap-2 text-center text-xs bg-teal-50 dark:bg-teal-950 rounded-xl p-3">
                {[["30-Day",30],["60-Day",60],["90-Day",90],["6-Mo",180],["12-Mo",365]].map(([l,n])=>(
                  <div key={l}><p className="font-bold text-gray-500">{l}</p><p className="text-teal-700 dark:text-teal-300 font-bold">{formatDate(addDaysToDate(form.startDate,n))}</p></div>
                ))}
              </div>
            )}
            <Select label="Tier / Status" options={Object.keys(TIER_COLORS)} value={form.tier} onChange={e=>setForm(p=>({...p,tier:e.target.value}))} />
            <Select label="PIP Status" options={Object.keys(PIP_COLORS)} value={form.pipStatus} onChange={e=>setForm(p=>({...p,pipStatus:e.target.value}))} />
            <Input label="Date Presented to Employee" type="date" value={form.datePresented} onChange={e=>setForm(p=>({...p,datePresented:e.target.value}))} />
            <div className="col-span-2"><Textarea label="Goals" value={form.goals} onChange={e=>setForm(p=>({...p,goals:e.target.value}))} /></div>
            <div className="col-span-2"><Textarea label="Development Notes" value={form.devNotes} onChange={e=>setForm(p=>({...p,devNotes:e.target.value}))} /></div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Btn variant="secondary" onClick={()=>setModal(null)}>Cancel</Btn>
            <Btn onClick={save}>Save Record</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── TAB: ATTENDANCE ──────────────────────────────────────────────────────────
function AttendanceTab({ attendance, setAttendance, empNames }) {
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [search, setSearch] = useState("");
  const [filterReason, setFilterReason] = useState("");
  const [filterEmp, setFilterEmp] = useState("");
  const blank = { employeeName:"",date:"",dow:"",time:"",reason:"Sick",protected:"No",hoursMissed:8,notes:"" };
  const [form, setForm] = useState(blank);

  const save = ()=>{
    if (!form.employeeName) return alert("Select an employee.");
    const entry = { ...form, dow: getDOW(form.date), id: modal==="add"?genId():modal.id };
    if (modal==="add") setAttendance(p=>[...p,entry]);
    else setAttendance(p=>p.map(a=>a.id===modal.id?entry:a));
    setModal(null);
  };
  const remove = (id) => setDeleteTarget(id);
  const confirmDelete = () => { setAttendance(p=>p.filter(a=>a.id!==deleteTarget)); setDeleteTarget(null); };

  const filtered = attendance.filter(a=>
    (a.employeeName+a.notes).toLowerCase().includes(search.toLowerCase()) &&
    (!filterReason||a.reason===filterReason) &&
    (!filterEmp||a.employeeName===filterEmp)
  ).sort((a,b)=>b.date.localeCompare(a.date));

  return (
    <div>
      <SectionTitle icon="🕐" title="Attendance Tracker" sub="Log every attendance incident. Spot patterns before they become problems." />
      <ColorLegend items={Object.fromEntries(Object.entries(ATTENDANCE_COLORS).map(([k,v])=>[k,{bg:v.badge.split(" ")[0]+" "+v.badge.split(" ")[1],text:v.badge.split(" ").slice(2).join(" ")}]))} />
      <div className="flex flex-wrap gap-3 mb-4">
        <div className="flex-1 min-w-[200px]"><SearchBar value={search} onChange={setSearch} placeholder="Search incidents…" /></div>
        <select value={filterEmp} onChange={e=>setFilterEmp(e.target.value)} className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm px-3 py-2 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500">
          <option value="">All Employees</option>
          {empNames.map(n=><option key={n}>{n}</option>)}
        </select>
        <select value={filterReason} onChange={e=>setFilterReason(e.target.value)} className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm px-3 py-2 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500">
          <option value="">All Reasons</option>
          {Object.keys(ATTENDANCE_COLORS).map(r=><option key={r}>{r}</option>)}
        </select>
        <Btn onClick={()=>{setForm(blank);setModal("add");}} data-quick-add>➕ Log Incident</Btn>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800 text-left">
              {["Employee","Date","Day","Time","Reason","Protected","Hrs Missed","Notes",""].map(h=>(
                <th key={h} className="px-4 py-3 text-xs font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
            {filtered.length===0&&<tr><td colSpan={9} className="px-4 py-12 text-center"><p className="text-gray-500 dark:text-gray-400 font-semibold">No incidents logged.</p><p className="text-sm text-gray-400 mt-1">Click <span className="font-bold text-teal-600">➕ Log Incident</span> to record your first attendance event.</p></td></tr>}
            {filtered.map(a=>(
              <tr key={a.id} className={`transition-colors ${ATTENDANCE_COLORS[a.reason]?.row||"bg-white dark:bg-gray-900"}`}>
                <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">{a.employeeName}</td>
                <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{formatDate(a.date)}</td>
                <td className={`px-4 py-3 font-bold text-xs ${(a.dow==="Monday"||a.dow==="Friday")?"text-orange-600 dark:text-orange-400":"text-gray-500 dark:text-gray-400"}`}>{a.dow}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{a.time}</td>
                <td className="px-4 py-3"><span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${ATTENDANCE_COLORS[a.reason]?.badge||""}`}>{a.reason}</span></td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400 text-xs">{a.protected}</td>
                <td className="px-4 py-3 font-bold text-gray-700 dark:text-gray-300">{a.hoursMissed}h</td>
                <td className="px-4 py-3 text-gray-500 dark:text-gray-400 max-w-[150px]"><p className="truncate text-xs">{a.notes}</p></td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <Btn size="sm" variant="secondary" onClick={()=>{setForm({...a});setModal(a);}}>✏️</Btn>
                    <Btn size="sm" variant="danger" onClick={()=>remove(a.id)}>🗑</Btn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {deleteTarget&&<ConfirmDelete onConfirm={confirmDelete} onCancel={()=>setDeleteTarget(null)}/>}
      {modal&&(
        <Modal title={modal==="add"?"Log Attendance Incident":"Edit Incident"} onClose={()=>setModal(null)}>
          <div className="grid grid-cols-2 gap-4">
            <Select label="Employee Name *" options={empNames} value={form.employeeName} onChange={e=>setForm(p=>({...p,employeeName:e.target.value}))} />
            <Input label="Date" type="date" value={form.date} onChange={e=>setForm(p=>({...p,date:e.target.value,dow:getDOW(e.target.value)}))} />
            <Input label="Day of Week (auto)" value={getDOW(form.date)||form.dow} readOnly className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-700 px-3 py-2 text-sm" />
            <Input label="Time (optional)" type="time" value={form.time} onChange={e=>setForm(p=>({...p,time:e.target.value}))} />
            <Select label="Reason" options={Object.keys(ATTENDANCE_COLORS)} value={form.reason} onChange={e=>setForm(p=>({...p,reason:e.target.value}))} />
            <Select label="Protected Leave" options={["No","Yes-FMLA","Yes-ADA","Yes-Other Protected"]} value={form.protected} onChange={e=>setForm(p=>({...p,protected:e.target.value}))} />
            <Input label="Hours Missed" type="number" step="0.5" min={0} max={24} value={form.hoursMissed} onChange={e=>setForm(p=>({...p,hoursMissed:parseFloat(e.target.value)||0}))} />
            <div className="col-span-2"><Textarea label="Notes" value={form.notes} onChange={e=>setForm(p=>({...p,notes:e.target.value}))} /></div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Btn variant="secondary" onClick={()=>setModal(null)}>Cancel</Btn>
            <Btn onClick={save}>Save Incident</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── TAB: TEAM DASHBOARD ──────────────────────────────────────────────────────
function DashboardTab({ employees, tasks, oneOnOnes, coaching, attendance }) {
  const activeEmps = employees.filter(e=>e.status!=="Terminated");
  const today = new Date();
  const thirtyDaysAgo = new Date(); thirtyDaysAgo.setDate(today.getDate()-30);

  const rows = activeEmps.map(e=>{
    const name = `${e.firstName} ${e.lastName}`;
    const empTasks = tasks.filter(t=>t.assignedTo===name);
    const openT = empTasks.filter(t=>t.status!=="Completed").length;
    const doneT = empTasks.filter(t=>t.status==="Completed").length;
    const empAtt = attendance.filter(a=>a.employeeName===name);
    const callouts = empAtt.length;
    const mfCallouts = empAtt.filter(a=>a.dow==="Monday"||a.dow==="Friday").length;
    const meetings = oneOnOnes.filter(o=>o.employeeName===name).length;
    const empCoaching = coaching.filter(c=>c.employeeName===name);
    const coachCount = empCoaching.length;
    const lastCoach = empCoaching.sort((a,b)=>b.date.localeCompare(a.date))[0];
    const lastRating = lastCoach?.rating||null;
    const lastMeeting = oneOnOnes.filter(o=>o.employeeName===name).sort((a,b)=>b.meetingDate.localeCompare(a.meetingDate))[0];
    const no1on1 = !lastMeeting || new Date(lastMeeting.meetingDate+"T12:00:00")<thirtyDaysAgo;
    return { name, openT, doneT, callouts, mfCallouts, meetings, coachCount, lastRating, no1on1 };
  });

  return (
    <div>
      <SectionTitle icon="📊" title="Team Dashboard" sub="Auto-calculated metrics for every employee. No manual entry. Updates automatically as data is added." />
      <div className="overflow-x-auto rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800 text-left">
              {["Employee","Open Tasks","Completed Tasks","Call-Outs","Mon/Fri","1:1 Meetings","Coaching","Last Rating"].map(h=>(
                <th key={h} className="px-4 py-3 text-xs font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
            {rows.map(r=>(
              <tr key={r.name} className="bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">{r.name}</td>
                <td className="px-4 py-3">
                  <span className={`font-bold ${r.openT>=5?"text-yellow-600 dark:text-yellow-400":"text-gray-700 dark:text-gray-300"}`}>
                    {r.openT>=5?"🟡 ":""}{r.openT}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{r.doneT}</td>
                <td className="px-4 py-3">
                  <span className={`font-bold ${r.callouts>=3?"text-red-600 dark:text-red-400":"text-gray-700 dark:text-gray-300"}`}>
                    {r.callouts>=3?"🔴 ":""}{r.callouts}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`font-bold ${r.mfCallouts>=2?"text-orange-600 dark:text-orange-400":"text-gray-700 dark:text-gray-300"}`}>
                    {r.mfCallouts>=2?"🟠 ":""}{r.mfCallouts}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`font-bold ${r.no1on1&&r.meetings===0?"text-yellow-600 dark:text-yellow-400":"text-gray-700 dark:text-gray-300"}`}>
                    {r.meetings===0?"🟡 ":""}{r.meetings}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{r.coachCount}</td>
                <td className="px-4 py-3">{r.lastRating?<span className="text-base">{"⭐".repeat(r.lastRating)}</span>:<span className="text-gray-300 text-xs">—</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-gray-500 dark:text-gray-400 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
        <span>🟡 Yellow = 0 meetings or 5+ open tasks</span>
        <span>🟠 Orange = 2+ Mon/Fri callouts</span>
        <span>🔴 Red = 3+ total callouts</span>
      </div>
    </div>
  );
}

// ─── TAB: CHARTS ──────────────────────────────────────────────────────────────
function ChartsTab({ tasks, coaching, oneOnOnes, attendance, employees }) {
  const empNames = employees.filter(e=>e.status!=="Terminated").map(e=>`${e.firstName} ${e.lastName}`);

  // Task Status Pie
  const taskStatusData = Object.entries(
    tasks.reduce((acc,t)=>{ acc[t.status]=(acc[t.status]||0)+1; return acc; },{})
  ).map(([name,value])=>({name,value}));

  // Coaching by type Bar
  const coachingTypeData = Object.entries(
    coaching.reduce((acc,c)=>{ acc[c.type]=(acc[c.type]||0)+1; return acc; },{})
  ).map(([name,value])=>({name,value}));

  // Tasks per employee
  const tasksPerEmp = empNames.map(n=>({
    name: n.split(" ")[0],
    Open: tasks.filter(t=>t.assignedTo===n&&t.status!=="Completed").length,
    Done: tasks.filter(t=>t.assignedTo===n&&t.status==="Completed").length,
  })).filter(d=>d.Open>0||d.Done>0);

  // 1:1 frequency
  const meetingFreq = empNames.map(n=>({
    name: n.split(" ")[0],
    Meetings: oneOnOnes.filter(o=>o.employeeName===n).length,
  })).filter(d=>d.Meetings>0);

  // Attendance per employee
  const attPerEmp = empNames.map(n=>({
    name: n.split(" ")[0],
    Incidents: attendance.filter(a=>a.employeeName===n).length,
  })).filter(d=>d.Incidents>0);

  // Callouts by day
  const dowData = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].map(dow=>({
    name: dow.slice(0,3),
    Callouts: attendance.filter(a=>a.dow===dow).length,
  }));

  // Callout types pie
  const calloutTypes = Object.entries(
    attendance.reduce((acc,a)=>{ acc[a.reason]=(acc[a.reason]||0)+1; return acc; },{})
  ).map(([name,value])=>({name,value}));

  // Ratings per employee
  const latestRatings = empNames.map(n=>{
    const c = coaching.filter(x=>x.employeeName===n).sort((a,b)=>b.date.localeCompare(a.date))[0];
    return { name: n.split(" ")[0], Rating: c?.rating||0 };
  }).filter(d=>d.Rating>0);

  // Rating distribution
  const ratingDist = [1,2,3,4,5].map(r=>({
    name: `${r} ⭐`,
    Count: coaching.filter(c=>c.rating===r).length,
  }));

  const ChartCard = ({ title, children }) => (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 shadow-sm">
      <p className="font-black text-gray-900 dark:text-white mb-4">{title}</p>
      {children}
    </div>
  );

  const TICK_STYLE = { fill:"#64748b", fontSize:11 };

  return (
    <div>
      <SectionTitle icon="📈" title="Charts & Analytics" sub="Visual dashboard — all charts pull live data and update automatically." />

      <div className="mb-6">
        <h3 className="text-lg font-black text-gray-800 dark:text-gray-200 mb-4">📋 Task & Coaching Overview</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <ChartCard title="Task Status Breakdown">
            {taskStatusData.length===0?<p className="text-gray-400 text-sm text-center py-8">No task data yet.</p>:(
              <ResponsiveContainer width="100%" height={220}>
                <PieChart><Pie data={taskStatusData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({name,value})=>`${name}: ${value}`} labelLine={false}>
                  {taskStatusData.map((_,i)=><Cell key={i} fill={CHART_COLORS[i%CHART_COLORS.length]}/>)}
                </Pie><Tooltip/></PieChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
          <ChartCard title="Coaching Activity by Type">
            {coachingTypeData.length===0?<p className="text-gray-400 text-sm text-center py-8">No coaching data yet.</p>:(
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={coachingTypeData} layout="vertical" margin={{left:20}}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
                  <XAxis type="number" tick={TICK_STYLE}/>
                  <YAxis type="category" dataKey="name" tick={TICK_STYLE} width={120}/>
                  <Tooltip/><Bar dataKey="value" fill={COLORS.teal} radius={[0,6,6,0]}/>
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-lg font-black text-gray-800 dark:text-gray-200 mb-4">👤 Employee Performance & Activity</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <ChartCard title="Tasks per Employee">
            {tasksPerEmp.length===0?<p className="text-gray-400 text-sm text-center py-8">No task data yet.</p>:(
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={tasksPerEmp}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
                  <XAxis dataKey="name" tick={TICK_STYLE}/><YAxis tick={TICK_STYLE}/>
                  <Tooltip/><Legend/>
                  <Bar dataKey="Open" fill={COLORS.orange} radius={[4,4,0,0]}/>
                  <Bar dataKey="Done" fill={COLORS.teal} radius={[4,4,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
          <ChartCard title="1:1 Meeting Frequency per Employee">
            {meetingFreq.length===0?<p className="text-gray-400 text-sm text-center py-8">No meeting data yet.</p>:(
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={meetingFreq}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
                  <XAxis dataKey="name" tick={TICK_STYLE}/><YAxis tick={TICK_STYLE}/>
                  <Tooltip/><Bar dataKey="Meetings" fill={COLORS.tealLight} radius={[4,4,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-lg font-black text-gray-800 dark:text-gray-200 mb-4">🕐 Attendance Analysis</h3>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <ChartCard title="Incidents per Employee">
            {attPerEmp.length===0?<p className="text-gray-400 text-sm text-center py-8">No attendance data.</p>:(
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={attPerEmp}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
                  <XAxis dataKey="name" tick={TICK_STYLE}/><YAxis tick={TICK_STYLE}/>
                  <Tooltip/><Bar dataKey="Incidents" fill={COLORS.red} radius={[4,4,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
          <ChartCard title="Call-Outs by Day of Week">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={dowData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
                <XAxis dataKey="name" tick={TICK_STYLE}/><YAxis tick={TICK_STYLE}/>
                <Tooltip/><Bar dataKey="Callouts" fill={COLORS.amber} radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
          <ChartCard title="Call-Out Types Distribution">
            {calloutTypes.length===0?<p className="text-gray-400 text-sm text-center py-8">No attendance data.</p>:(
              <ResponsiveContainer width="100%" height={200}>
                <PieChart><Pie data={calloutTypes} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({name})=>name} labelLine={false} fontSize={9}>
                  {calloutTypes.map((_,i)=><Cell key={i} fill={CHART_COLORS[i%CHART_COLORS.length]}/>)}
                </Pie><Tooltip/></PieChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-black text-gray-800 dark:text-gray-200 mb-4">⭐ Performance Ratings</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <ChartCard title="Last Performance Rating by Employee">
            {latestRatings.length===0?<p className="text-gray-400 text-sm text-center py-8">No rating data.</p>:(
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={latestRatings}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
                  <XAxis dataKey="name" tick={TICK_STYLE}/><YAxis domain={[0,5]} tick={TICK_STYLE}/>
                  <Tooltip/><Bar dataKey="Rating" fill={COLORS.green} radius={[4,4,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
          <ChartCard title="Coaching Session Ratings Distribution">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={ratingDist}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
                <XAxis dataKey="name" tick={TICK_STYLE}/><YAxis tick={TICK_STYLE}/>
                <Tooltip/><Bar dataKey="Count" fill={COLORS.tealDark} radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </div>
    </div>
  );
}

// ─── TAB: SETTINGS ───────────────────────────────────────────────────────────
function SettingsTab({ teamName, setTeamName, dark, setDark }) {
  const [draft, setDraft] = useState(teamName);
  const save = () => setTeamName(draft.trim());
  return (
    <div className="max-w-lg">
      <SectionTitle icon="⚙️" title="Settings" sub="Personalize LeadBoard for your team." />
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 shadow-sm space-y-6">
        <div>
          <label className="text-xs font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 block mb-2">Team Name</label>
          <p className="text-xs text-gray-400 mb-3">Displays on the Home page as your team identifier.</p>
          <div className="flex gap-3">
            <input
              value={draft}
              onChange={e=>setDraft(e.target.value)}
              onKeyDown={e=>e.key==="Enter"&&save()}
              placeholder="e.g. Cardiology Team"
              className="flex-1 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <Btn onClick={save}>Save</Btn>
          </div>
          {teamName&&<p className="text-xs text-teal-600 dark:text-teal-400 mt-2">Saved: <span className="font-bold">{teamName}</span></p>}
        </div>
        <div>
          <label className="text-xs font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 block mb-2">Appearance</label>
          <button onClick={()=>setDark(d=>!d)}
            className="flex items-center gap-3 px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 hover:border-teal-400 transition-all text-sm font-semibold text-gray-700 dark:text-gray-300">
            <span className="text-lg">{dark?"☀️":"🌙"}</span>
            {dark?"Switch to Light Mode":"Switch to Dark Mode"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
const TABS = [
  { id:"welcome",     icon:"🏠", label:"Home" },
  { id:"employees",   icon:"👥", label:"Employee Directory" },
  { id:"tasks",       icon:"✅", label:"Task Tracker" },
  { id:"oneOnOnes",   icon:"💬", label:"One-on-One Log" },
  { id:"coaching",    icon:"📋", label:"Coaching & Performance" },
  { id:"development", icon:"🌱", label:"Employee Development" },
  { id:"attendance",  icon:"🕐", label:"Attendance Tracker" },
  { id:"dashboard",   icon:"📊", label:"Team Dashboard" },
  { id:"charts",      icon:"📈", label:"Charts & Analytics" },
  { id:"settings",    icon:"⚙️", label:"Settings" },
];

function loadData(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch { return fallback; }
}

export default function App() {
  const [dark, setDark] = useState(()=>loadData("lb_dark",false));
  const [tab, setTab] = useState("welcome");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dismissedAlerts, setDismissedAlerts] = useState(()=>loadData("lb_dismissed",[]));
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [teamName, setTeamName] = useState(()=>loadData("lb_teamName",""));

  // Initialize sample data only if localStorage is empty
  const [employees, setEmployees] = useState(()=>{
    const stored = loadData("lb_employees", null);
    if (stored) return stored;
    return SAMPLE_EMPLOYEES;
  });

  const [sampleData] = useState(()=>buildSampleData(SAMPLE_EMPLOYEES));
  const [tasks, setTasks] = useState(()=>loadData("lb_tasks", sampleData.tasks));
  const [oneOnOnes, setOneOnOnes] = useState(()=>loadData("lb_oneOnOnes", sampleData.oneOnOnes));
  const [coaching, setCoaching] = useState(()=>loadData("lb_coaching", sampleData.coaching));
  const [development, setDevelopment] = useState(()=>loadData("lb_development", sampleData.development));
  const [attendance, setAttendance] = useState(()=>loadData("lb_attendance", sampleData.attendance));

  // Persist to localStorage
  useEffect(()=>{ localStorage.setItem("lb_dark",JSON.stringify(dark)); },[dark]);
  useEffect(()=>{ localStorage.setItem("lb_employees",JSON.stringify(employees)); },[employees]);
  useEffect(()=>{ localStorage.setItem("lb_tasks",JSON.stringify(tasks)); },[tasks]);
  useEffect(()=>{ localStorage.setItem("lb_oneOnOnes",JSON.stringify(oneOnOnes)); },[oneOnOnes]);
  useEffect(()=>{ localStorage.setItem("lb_coaching",JSON.stringify(coaching)); },[coaching]);
  useEffect(()=>{ localStorage.setItem("lb_development",JSON.stringify(development)); },[development]);
  useEffect(()=>{ localStorage.setItem("lb_attendance",JSON.stringify(attendance)); },[attendance]);
  useEffect(()=>{ localStorage.setItem("lb_dismissed",JSON.stringify(dismissedAlerts)); },[dismissedAlerts]);
  useEffect(()=>{ localStorage.setItem("lb_teamName",JSON.stringify(teamName)); },[teamName]);

  const dismissAlert = (id) => setDismissedAlerts(p=>[...p,id]);

  const empNames = employees.map(e=>`${e.firstName} ${e.lastName}`);
  const data = { employees, tasks, oneOnOnes, coaching, development, attendance };

  const resetAll = () => {
    const fresh = buildSampleData(SAMPLE_EMPLOYEES);
    setEmployees(SAMPLE_EMPLOYEES);
    setTasks(fresh.tasks);
    setOneOnOnes(fresh.oneOnOnes);
    setCoaching(fresh.coaching);
    setDevelopment(fresh.development);
    setAttendance(fresh.attendance);
    setDismissedAlerts([]);
    setShowResetConfirm(false);
  };

  const clearAll = () => {
    setEmployees([]);
    setTasks([]);
    setOneOnOnes([]);
    setCoaching([]);
    setDevelopment([]);
    setAttendance([]);
    setDismissedAlerts([]);
    setShowResetConfirm(false);
  };

  // Floating + button quick entry
  const [quickModal, setQuickModal] = useState(false);

  return (
    <div className={dark?"dark":""}>
      <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-white flex">

        {/* Sidebar overlay (mobile) */}
        {sidebarOpen&&<div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={()=>setSidebarOpen(false)}/>}

        {/* Sidebar */}
        <aside className={`fixed top-0 left-0 h-full z-40 w-64 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 flex flex-col shadow-xl transition-transform duration-300 ${sidebarOpen?"translate-x-0":"-translate-x-full"} lg:translate-x-0 lg:static lg:shadow-none`}>
          <div className="p-5 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-teal-600 flex items-center justify-center text-white font-black text-sm">L</div>
              <div>
                <p className="font-black text-gray-900 dark:text-white text-sm leading-none">LeadBoard</p>
                <p className="text-xs text-teal-600 dark:text-teal-400">Lead with proof.</p>
              </div>
            </div>
          </div>
          <nav className="flex-1 overflow-y-auto p-3">
            {TABS.map(t=>(
              <button key={t.id} onClick={()=>{ setTab(t.id); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 mb-0.5 ${
                  tab===t.id
                  ?"bg-teal-600 text-white shadow-sm"
                  :"text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white"
                }`}>
                <span className="text-base">{t.icon}</span>
                <span className="truncate">{t.label}</span>
              </button>
            ))}
          </nav>
          <div className="p-3 border-t border-gray-100 dark:border-gray-800">
            <button onClick={()=>setShowResetConfirm(true)}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950 transition-all font-semibold">
              🔄 Reset / Clear Data
            </button>
          </div>
        </aside>

        {/* Main */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top nav */}
          <header className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-4 py-3 flex items-center justify-between gap-4 sticky top-0 z-20">
            <button className="lg:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" onClick={()=>setSidebarOpen(true)}>
              <div className="space-y-1"><div className="w-5 h-0.5 bg-gray-600 dark:bg-gray-400"/><div className="w-5 h-0.5 bg-gray-600 dark:bg-gray-400"/><div className="w-5 h-0.5 bg-gray-600 dark:bg-gray-400"/></div>
            </button>
            <div className="hidden lg:block">
              <p className="font-black text-gray-900 dark:text-white text-sm">{TABS.find(t=>t.id===tab)?.icon} {TABS.find(t=>t.id===tab)?.label}</p>
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <button onClick={()=>setDark(d=>!d)}
                className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-600 dark:text-gray-400 text-lg" title="Toggle dark mode">
                {dark?"☀️":"🌙"}
              </button>
            </div>
          </header>

          {/* Content */}
          <main className="flex-1 overflow-y-auto p-4 lg:p-8 max-w-7xl w-full mx-auto">
            {tab==="welcome"&&<WelcomeTab data={data} setTab={setTab} dismissedAlerts={dismissedAlerts} dismissAlert={dismissAlert} teamName={teamName}/>}
            {tab==="employees"&&<EmployeeTab employees={employees} setEmployees={setEmployees}/>}
            {tab==="tasks"&&<TaskTab tasks={tasks} setTasks={setTasks} empNames={empNames}/>}
            {tab==="oneOnOnes"&&<OneOnOneTab oneOnOnes={oneOnOnes} setOneOnOnes={setOneOnOnes} empNames={empNames}/>}
            {tab==="coaching"&&<CoachingTab coaching={coaching} setCoaching={setCoaching} empNames={empNames} employees={employees} tasks={tasks} attendance={attendance} oneOnOnes={oneOnOnes} development={development}/>}
            {tab==="development"&&<DevelopmentTab development={development} setDevelopment={setDevelopment} empNames={empNames} employees={employees}/>}
            {tab==="attendance"&&<AttendanceTab attendance={attendance} setAttendance={setAttendance} empNames={empNames}/>}
            {tab==="dashboard"&&<DashboardTab employees={employees} tasks={tasks} oneOnOnes={oneOnOnes} coaching={coaching} attendance={attendance}/>}
            {tab==="charts"&&<ChartsTab tasks={tasks} coaching={coaching} oneOnOnes={oneOnOnes} attendance={attendance} employees={employees}/>}
            {tab==="settings"&&<SettingsTab teamName={teamName} setTeamName={setTeamName} dark={dark} setDark={setDark}/>}
          </main>
        </div>

        {/* Floating + button */}
        {tab!=="welcome"&&tab!=="dashboard"&&tab!=="charts"&&(
          <button
            onClick={()=>{
              const tabMap = { employees:"employees", tasks:"tasks", oneOnOnes:"oneOnOnes", coaching:"coaching", development:"development", attendance:"attendance" };
              // The modal open is handled per tab — this just triggers click on the tab's Add button
              document.querySelector("[data-quick-add]")?.click();
            }}
            className="fixed bottom-8 right-8 z-50 w-14 h-14 bg-teal-600 hover:bg-teal-700 text-white rounded-full shadow-2xl text-2xl flex items-center justify-center transition-all duration-150 hover:scale-110 font-bold"
            title="Quick add entry">
            ➕
          </button>
        )}

        {/* Reset confirm modal */}
        {showResetConfirm&&(
          <Modal title="Reset Data" onClose={()=>setShowResetConfirm(false)}>
            <p className="text-gray-700 dark:text-gray-300 mb-6">What would you like to do?</p>
            <div className="space-y-3">
              <button onClick={resetAll} className="w-full p-4 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950 text-left hover:shadow-md transition-all">
                <p className="font-black text-amber-800 dark:text-amber-300">🔄 Reload Sample Data</p>
                <p className="text-sm text-amber-700 dark:text-amber-400 mt-1">Restores the pre-filled demo data so you can explore features.</p>
              </button>
              <button onClick={clearAll} className="w-full p-4 rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950 text-left hover:shadow-md transition-all">
                <p className="font-black text-red-800 dark:text-red-300">🗑️ Clear All Data</p>
                <p className="text-sm text-red-700 dark:text-red-400 mt-1">Permanently removes all data. Start fresh with your real team.</p>
              </button>
              <Btn variant="secondary" onClick={()=>setShowResetConfirm(false)} className="w-full">Cancel</Btn>
            </div>
          </Modal>
        )}
      </div>
    </div>
  );
}
