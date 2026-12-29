'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Bot,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Home as HomeIcon,
  Menu,
  NotebookPen,
  PawPrint,
  Plus,
  Route,
  Settings,
  User,
  UserCog,
  X,
} from 'lucide-react';

// --- 1. TIPE DATA ---

type MenuId = 'home' | 'roadmap' | 'profile-settings' | 'ai-agent' | 'pet-park';
type NoteTab = 'notes' | 'reviews';
type TaskFilter = 'all' | 'ai' | 'user';
type TaskSource = 'ai' | 'user';

type StreakDay = {
  id: string;
  label: string;
  fullName: string;
  completed: boolean;
};

type NoteItem = {
  id: number;
  title: string;
  dateLabel: string;
  body: string;
};

type ReviewItem = {
  id: number;
  title: string;
  body: string;
};

type TaskItem = {
  id: number;
  title: string;
  duration: string;
  source: TaskSource;
  completed: boolean;
};

type CalendarDay = {
  key: string;
  dayName: string;
  dayNumber: number;
  fullLabel: string;
  isCurrentMonth: boolean;
};

type ReminderItem = {
  id: number;
  title: string;
  time: string;
};

// --- 2. DATA CONTOH (DUMMY) - Nanti mudah dihubungkan ke backend/database ---

const NAV_MENUS: { id: MenuId; label: string; icon: typeof HomeIcon }[] = [
  { id: 'home', label: 'Home', icon: HomeIcon },
  { id: 'roadmap', label: 'Roadmap', icon: Route },
  { id: 'profile-settings', label: 'Profile / Settings', icon: UserCog },
  { id: 'ai-agent', label: 'AI Agent', icon: Bot },
  { id: 'pet-park', label: 'Pet Park', icon: PawPrint },
];

const INITIAL_STREAK_DAYS: StreakDay[] = [
  { id: 'M', label: 'M', fullName: 'Minggu', completed: false },
  { id: 'S1', label: 'S', fullName: 'Senin', completed: true },
  { id: 'S2', label: 'S', fullName: 'Selasa', completed: true },
  { id: 'R', label: 'R', fullName: 'Rabu', completed: false },
  { id: 'K', label: 'K', fullName: 'Kamis', completed: false },
  { id: 'J', label: 'J', fullName: 'Jumat', completed: false },
  { id: 'S3', label: 'S', fullName: 'Sabtu', completed: false },
];

const INITIAL_NOTES: NoteItem[] = [
  {
    id: 1,
    title: 'Rangkuman Kalkulus Bab 3',
    dateLabel: 'Hari ini',
    body: 'Aturan rantai untuk fungsi komposit & latihan turunan implisit nomor 1–5.',
  },
  {
    id: 2,
    title: 'Catatan Basis Data (Normalisasi)',
    dateLabel: '28 Des',
    body: 'Perbedaan 2NF dan 3NF: pastikan tidak ada ketergantungan transitif pada primary key.',
  },
  {
    id: 3,
    title: 'Ide Proyek AI Agent',
    dateLabel: '26 Des',
    body: 'Tambahkan mode Pomodoro 25 menit dengan hadiah koin untuk Pet Park.',
  },
];

const INITIAL_REVIEWS: ReviewItem[] = [
  {
    id: 1,
    title: 'Rangkum Slide Basis Data',
    body: 'Review: Sudah paham ERD, tinggal perbanyak latihan query JOIN sebelum kuis.',
  },
  {
    id: 2,
    title: 'Latihan 10 Soal Algoritma',
    body: 'Review: 8/10 benar. Perlu ulang materi rekursi & dynamic programming.',
  },
];

const INITIAL_TASKS: TaskItem[] = [
  {
    id: 1,
    title: 'Review materi Struktur Data: Tree & Graph',
    duration: '45 mnt',
    source: 'ai',
    completed: false,
  },
  {
    id: 2,
    title: 'Kerjakan latihan 5 soal Turunan Implisit',
    duration: '30 mnt',
    source: 'user',
    completed: false,
  },
  {
    id: 3,
    title: 'Flashcard kosakata Bahasa Inggris Akademik (20 kartu)',
    duration: '20 mnt',
    source: 'ai',
    completed: false,
  },
  {
    id: 4,
    title: 'Latihan 10 soal Algoritma Rekursi',
    duration: '25 mnt',
    source: 'ai',
    completed: false,
  },
  {
    id: 5,
    title: 'Rangkum slide Pengantar Basis Data',
    duration: '35 mnt',
    source: 'user',
    completed: true,
  },
];

const CALENDAR_DAYS: CalendarDay[] = [
  { key: '2026-12-27', dayName: 'Min', dayNumber: 27, fullLabel: '27 Des 2026', isCurrentMonth: true },
  { key: '2026-12-28', dayName: 'Sen', dayNumber: 28, fullLabel: '28 Des 2026', isCurrentMonth: true },
  { key: '2026-12-29', dayName: 'Sel', dayNumber: 29, fullLabel: '29 Des 2026', isCurrentMonth: true },
  { key: '2026-12-30', dayName: 'Rab', dayNumber: 30, fullLabel: '30 Des 2026', isCurrentMonth: true },
  { key: '2026-12-31', dayName: 'Kam', dayNumber: 31, fullLabel: '31 Des 2026', isCurrentMonth: true },
  { key: '2027-01-01', dayName: 'Jum', dayNumber: 1, fullLabel: '1 Jan 2027', isCurrentMonth: false },
  { key: '2027-01-02', dayName: 'Sab', dayNumber: 2, fullLabel: '2 Jan 2027', isCurrentMonth: false },
];

const INITIAL_REMINDERS: Record<string, ReminderItem[]> = {
  '2026-12-29': [{ id: 1, title: 'Submit Draft Makalah AI', time: '23:59' }],
  '2026-12-30': [{ id: 2, title: 'Kuis Kalkulus Bab 3', time: '09:00' }],
  '2027-01-02': [{ id: 3, title: 'Presentasi Kelompok Basis Data', time: '13:30' }],
};

// Pilihan kustomisasi sederhana untuk halaman Pet Park
const PET_SPECIES = ['🐱', '🐶', '🦊', '🐰'];
const PET_ACCESSORIES = [
  { label: 'Tanpa Aksesoris', icon: '' },
  { label: 'Topi Wisuda', icon: '🎓' },
  { label: 'Kacamata', icon: '🕶️' },
  { label: 'Pita', icon: '🎀' },
  { label: 'Mahkota', icon: '👑' },
];
const PET_BG_OPTIONS = [
  { label: 'Kuning Lembut', className: 'bg-light-secondary-container' },
  { label: 'Krem Hangat', className: 'bg-light-surface-container-high' },
  { label: 'Kuning Pucat', className: 'bg-light-surface-variant' },
];

const PAGE_DESCRIPTIONS: Record<Exclude<MenuId, 'home' | 'pet-park'>, { title: string; description: string }> = {
  roadmap: {
    title: 'Roadmap',
    description: 'Di sini nantinya tampil daftar lengkap roadmap belajar per tahap beserta checklist dan estimasi waktu.',
  },
  'profile-settings': {
    title: 'Profile / Settings',
    description: 'Di sini nantinya tampil informasi akun, riwayat fokus harian, notifikasi reminder, dan preferensi tampilan.',
  },
  'ai-agent': {
    title: 'AI Agent',
    description: 'Di sini nantinya kamu bisa mengetik tujuan belajar, lalu AI Agent otomatis menyusun tugas harian dan roadmapnya.',
  },
};

export default function Home() {
  // Navigasi menu & popup header
  const [activeMenu, setActiveMenu] = useState<MenuId>('home');
  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerActionsRef = useRef<HTMLDivElement>(null);

  // State progres mingguan (7 lingkaran)
  const [streakDays, setStreakDays] = useState<StreakDay[]>(INITIAL_STREAK_DAYS);

  // State catatan & review
  const [noteTab, setNoteTab] = useState<NoteTab>('notes');
  const [notes, setNotes] = useState<NoteItem[]>(INITIAL_NOTES);
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteBody, setNewNoteBody] = useState('');

  // State tugas harian
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [taskFilter, setTaskFilter] = useState<TaskFilter>('all');
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDuration, setNewTaskDuration] = useState('');

  // State kalender & deadline reminder
  const [selectedDateKey, setSelectedDateKey] = useState('2026-12-29');
  const [remindersByDate, setRemindersByDate] = useState<Record<string, ReminderItem[]>>(INITIAL_REMINDERS);
  const [showReminderForm, setShowReminderForm] = useState(false);
  const [newReminderTitle, setNewReminderTitle] = useState('');
  const [newReminderTime, setNewReminderTime] = useState('');

  // State kustomisasi Pet Park
  const [petName, setPetName] = useState('Mochi');
  const [petEmoji, setPetEmoji] = useState('🐱');
  const [petAccessory, setPetAccessory] = useState('🎓');
  const [petBg, setPetBg] = useState('bg-light-secondary-container');

  // Tutup popup notifikasi & hamburger saat klik di luar atau tekan Escape
  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (headerActionsRef.current && !headerActionsRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
        setMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setNotifOpen(false);
        setMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Nilai turunan tugas harian
  const visibleTasks = tasks.filter((task) => taskFilter === 'all' || task.source === taskFilter);
  const completedTasksCount = tasks.filter((task) => task.completed).length;
  const totalTasksCount = tasks.length;
  const taskProgressPercent =
    totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  // Data tanggal terpilih di kalender
  const selectedDayInfo = CALENDAR_DAYS.find((day) => day.key === selectedDateKey) ?? CALENDAR_DAYS[2];
  const activeReminders = remindersByDate[selectedDateKey] ?? [];
  const petExp = Math.min(100, 35 + completedTasksCount * 20);

  // --- HANDLER INTERAKSI ---

  function selectMenu(menu: MenuId) {
    setActiveMenu(menu);
    setMenuOpen(false);
    setNotifOpen(false);
  }

  function toggleStreakDay(id: string) {
    setStreakDays((prev) =>
      prev.map((day) => (day.id === id ? { ...day, completed: !day.completed } : day))
    );
  }

  function toggleTask(id: number) {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task))
    );
  }

  function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    const title = newTaskTitle.trim();
    if (!title) return;

    const newTask: TaskItem = {
      id: Date.now(),
      title,
      duration: newTaskDuration.trim() || '30 mnt',
      source: 'user',
      completed: false,
    };
    setTasks((prev) => [newTask, ...prev]);
    setNewTaskTitle('');
    setNewTaskDuration('');
    setShowTaskForm(false);
  }

  function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    const title = newNoteTitle.trim();
    const body = newNoteBody.trim();
    if (!title || !body) return;

    const newNote: NoteItem = {
      id: Date.now(),
      title,
      dateLabel: 'Baru saja',
      body,
    };
    setNotes((prev) => [newNote, ...prev]);
    setNoteTab('notes');
    setNewNoteTitle('');
    setNewNoteBody('');
    setShowNoteForm(false);
  }

  function handleAddReminder(e: React.FormEvent) {
    e.preventDefault();
    const title = newReminderTitle.trim();
    if (!title) return;

    const newReminder: ReminderItem = {
      id: Date.now(),
      title,
      time: newReminderTime.trim() || '23:59',
    };
    setRemindersByDate((prev) => ({
      ...prev,
      [selectedDateKey]: [...(prev[selectedDateKey] ?? []), newReminder],
    }));
    setNewReminderTitle('');
    setNewReminderTime('');
    setShowReminderForm(false);
  }

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface antialiased">
      <div className="min-h-screen max-w-[1200px] mx-auto px-4 md:px-6 py-6 flex flex-col gap-6">
        {/* ================= TOP NAVIGATION BAR ================= */}
        <header className="flex items-center justify-between gap-4 pb-2 border-b border-light-outline-variant relative z-30">
          {/* Kiri Atas: Profile & Settings */}
          <button
            type="button"
            onClick={() => selectMenu('profile-settings')}
            aria-label="Buka Profile dan Settings"
            className="flex items-center gap-2 p-1 pr-4 rounded-full bg-light-surface-container-lowest border border-light-outline-variant hover:bg-light-surface-variant transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span className="w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-bold text-sm shrink-0">
              I
            </span>
            <span className="flex flex-col items-start text-left">
              <span className="font-bold text-sm text-light-on-surface leading-tight">
                Irjibiti
              </span>
              <span className="font-bold text-xs text-light-on-surface-variant leading-tight flex items-center gap-1">
                <span>Profile &amp; Settings</span>
                <Settings className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </span>
          </button>

          {/* Kanan Atas: Notifikasi & Hamburger Popup */}
          <div ref={headerActionsRef} className="flex items-center gap-2 relative">
            {/* Tombol Notifikasi */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((open) => !open);
                  setMenuOpen(false);
                }}
                aria-label="Notifikasi pengingat"
                aria-expanded={notifOpen}
                aria-controls="notif-popover"
                className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-variant hover:text-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-150"
              >
                <Bell className="w-[18px] h-[18px]" aria-hidden="true" />
                <span
                  role="status"
                  aria-label="2 pengingat baru"
                  className="absolute top-2 right-2 inline-block w-2.5 h-2.5 rounded-full bg-light-primary-container ring-2 ring-light-surface-container-lowest"
                />
              </button>

              {notifOpen && (
                <div
                  id="notif-popover"
                  className="absolute right-0 mt-2 w-72 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-4 shadow-lg z-40 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-light-on-surface">Pengingat Terbaru</span>
                    <span className="font-bold text-xs text-light-primary">2 Baru</span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <div className="p-2.5 rounded-xl bg-light-surface-container-low flex flex-col gap-0.5">
                      <span className="font-bold text-xs text-light-on-surface">Deadline Kuis Kalkulus</span>
                      <span className="text-xs text-light-on-surface-variant">Besok, 30 Des · 09:00 WIB</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-light-surface-container-low flex flex-col gap-0.5">
                      <span className="font-bold text-xs text-light-on-surface">AI Agent menambahkan 2 tugas</span>
                      <span className="text-xs text-light-on-surface-variant">Disesuaikan dengan jadwal ujianmu</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Tombol Hamburger Menu */}
            <div className="relative inline-block">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen((open) => !open);
                  setNotifOpen(false);
                }}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-controls="hamburger-popup"
                aria-label="Buka menu utama"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-primary-container text-light-on-primary-container hover:bg-light-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-150"
              >
                {menuOpen ? (
                  <X className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Menu className="w-5 h-5" aria-hidden="true" />
                )}
              </button>

              {menuOpen && (
                <ul
                  role="menu"
                  id="hamburger-popup"
                  className="absolute right-0 mt-2 w-60 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-2 shadow-lg z-40 flex flex-col gap-1"
                >
                  {NAV_MENUS.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeMenu === item.id;
                    return (
                      <li key={item.id} role="menuitem">
                        <button
                          type="button"
                          onClick={() => selectMenu(item.id)}
                          className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-left transition-colors duration-150 ${
                            isActive
                              ? 'bg-light-secondary-container text-light-on-secondary-container font-bold text-sm'
                              : 'text-light-on-surface hover:bg-light-surface-container font-medium text-sm'
                          }`}
                        >
                          <Icon
                            className={`w-[18px] h-[18px] shrink-0 ${
                              isActive
                                ? 'text-light-on-secondary-container'
                                : item.id === 'ai-agent'
                                  ? 'text-light-primary'
                                  : 'text-light-on-surface-variant'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{item.label}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </header>

        {/* ================= HALAMAN UTAMA (HOME) ================= */}
        {activeMenu === 'home' && (
          <main className="flex flex-col gap-6">
            {/* 1. Hero Greeting & Progres Mingguan */}
            <section
              aria-label="Status belajar harian"
              className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-[24px] p-6 md:p-8 flex flex-col items-center text-center gap-4"
            >
              <div className="flex flex-col items-center gap-1.5">
                <h1 className="font-extrabold text-[26px] md:text-[34px] leading-[34px] md:leading-[42px] tracking-[-0.25px] md:tracking-[-0.4px] text-light-on-surface text-balance">
                  Sampai bertemu besok :)
                </h1>
                <p className="font-medium text-sm text-light-on-surface-variant text-pretty max-w-prose">
                  Target belajar hari ini hampir selesai. Tetap jaga konsistensi minggu ini!
                </p>
              </div>

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-light-surface-container-low border border-light-outline-variant">
                <Clock className="w-[18px] h-[18px] text-light-primary" aria-hidden="true" />
                <span className="font-mono font-medium text-[13px] text-light-on-surface tabular-nums">
                  2j 15m
                </span>
                <span className="font-medium text-xs text-light-on-surface-variant">
                  Fokus hari ini
                </span>
              </div>

              {/* 7 Lingkaran Progres Mingguan */}
              <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 border-t border-light-outline-variant">
                <span className="font-bold text-[13px] text-light-on-surface-variant">
                  Progres Mingguan
                </span>
                <div className="flex items-center gap-2" role="group" aria-label="Hari belajar minggu ini">
                  {streakDays.map((day) => (
                    <button
                      key={day.id}
                      type="button"
                      onClick={() => toggleStreakDay(day.id)}
                      aria-pressed={day.completed}
                      aria-label={day.completed ? `${day.fullName} selesai` : day.fullName}
                      className={`w-10 h-10 rounded-full font-bold text-sm flex items-center justify-center transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                        day.completed
                          ? 'bg-light-primary-container text-light-on-primary-container'
                          : 'border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant hover:border-light-primary'
                      }`}
                    >
                      {day.completed ? (
                        <Check className="w-5 h-5 stroke-[2.5]" aria-hidden="true" />
                      ) : (
                        <span>{day.label}</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* 2. Baris Tengah: Catatan (Kiri) & Tugas Harian (Kanan) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Kolom Kiri (5 cols): Catatan & Review Selesai */}
              <aside className="lg:col-span-5 flex flex-col gap-4 h-full">
                <section
                  aria-label="Catatan dan review tugas selesai"
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[24px] p-6 flex flex-col gap-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <NotebookPen className="w-5 h-5 text-light-primary" aria-hidden="true" />
                      <h2 className="font-bold text-[20px] leading-7 text-light-on-surface">
                        Catatan
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowNoteForm((prev) => !prev)}
                      className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl bg-light-secondary-container text-light-on-secondary-container font-bold text-xs hover:bg-light-surface-variant transition-colors duration-150 shrink-0"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>Catatan</span>
                    </button>
                  </div>

                  {/* Tab Catatan Saya vs Review Selesai */}
                  <div
                    className="grid grid-cols-2 p-1 rounded-xl bg-light-surface-container border border-light-outline-variant gap-1"
                    role="tablist"
                    aria-label="Filter catatan"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={noteTab === 'notes'}
                      onClick={() => setNoteTab('notes')}
                      className={`py-1.5 px-2 rounded-lg font-bold text-xs transition-colors duration-150 ${
                        noteTab === 'notes'
                          ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      Catatan Saya
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={noteTab === 'reviews'}
                      onClick={() => setNoteTab('reviews')}
                      className={`py-1.5 px-2 rounded-lg font-bold text-xs transition-colors duration-150 ${
                        noteTab === 'reviews'
                          ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      Review Selesai
                    </button>
                  </div>

                  {/* Form Tambah Catatan */}
                  {showNoteForm && (
                    <form
                      onSubmit={handleAddNote}
                      className="flex flex-col gap-2 p-3 rounded-2xl bg-light-surface-container-low border border-light-outline-variant"
                    >
                      <input
                        type="text"
                        required
                        value={newNoteTitle}
                        onChange={(e) => setNewNoteTitle(e.target.value)}
                        placeholder="Judul catatan..."
                        className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-medium text-xs px-3 py-2 outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                      />
                      <textarea
                        rows={2}
                        required
                        value={newNoteBody}
                        onChange={(e) => setNewNoteBody(e.target.value)}
                        placeholder="Isi ringkasan belajar..."
                        className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-medium text-xs px-3 py-2 outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary resize-none"
                      />
                      <button
                        type="submit"
                        className="self-end px-4 py-1.5 rounded-xl bg-light-primary-container text-light-on-primary-container font-bold text-xs hover:bg-light-primary-hover transition-colors duration-150"
                      >
                        Simpan Catatan
                      </button>
                    </form>
                  )}
                </section>

                {/* Daftar Kartu Catatan / Review */}
                {noteTab === 'notes' ? (
                  <div className="flex-1 flex flex-col gap-2">
                    {notes.map((note) => (
                      <article
                        key={note.id}
                        className="flex-1 flex flex-col justify-center gap-1 bg-light-surface-container-lowest hover:bg-light-surface-variant border border-light-outline-variant rounded-2xl p-4 cursor-pointer transition-colors duration-150"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-bold text-base text-light-on-surface">
                            {note.title}
                          </h3>
                          <span className="font-mono font-medium text-xs text-light-on-surface-variant tabular-nums shrink-0">
                            {note.dateLabel}
                          </span>
                        </div>
                        <p className="font-medium text-xs leading-[18px] text-light-on-surface-variant text-pretty">
                          {note.body}
                        </p>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {INITIAL_REVIEWS.map((review) => (
                      <article
                        key={review.id}
                        className="flex flex-col gap-1 bg-light-surface-container-lowest hover:bg-light-surface-variant border border-light-outline-variant rounded-2xl p-4 cursor-pointer transition-colors duration-150"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <CheckCircle2
                              className="w-[18px] h-[18px] text-light-primary shrink-0"
                              aria-hidden="true"
                            />
                            <h3 className="font-bold text-base text-light-on-surface truncate">
                              {review.title}
                            </h3>
                          </div>
                          <span className="font-mono font-medium text-xs text-light-primary tabular-nums shrink-0">
                            Selesai
                          </span>
                        </div>
                        <p className="font-medium text-xs leading-[18px] text-light-on-surface-variant text-pretty">
                          {review.body}
                        </p>
                      </article>
                    ))}
                  </div>
                )}
              </aside>

              {/* Kolom Kanan (7 cols): Tugas Harian */}
              <section
                aria-label="List tugas harian"
                className="lg:col-span-7 h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-[24px] p-6 flex flex-col gap-4"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <h2 className="font-bold text-[20px] leading-7 text-light-on-surface">
                        Tugas Harian
                      </h2>
                      <span
                        role="status"
                        className="inline-flex items-center justify-center min-w-[24px] h-6 px-2 rounded-full bg-light-secondary-container text-light-on-secondary-container font-bold text-xs tabular-nums"
                      >
                        {visibleTasks.length}
                      </span>
                    </div>
                    <p className="font-medium text-xs text-light-on-surface-variant">
                      Gabungan tugas yang kamu tambahkan dan rekomendasi AI Agent
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Filter Sumber Tugas */}
                    <div
                      className="inline-flex items-center p-1 rounded-xl bg-light-surface-container border border-light-outline-variant gap-1 shrink-0"
                      role="group"
                      aria-label="Filter sumber tugas"
                    >
                      {(
                        [
                          { id: 'all', label: 'Semua' },
                          { id: 'ai', label: 'AI Agent' },
                          { id: 'user', label: 'Mandiri' },
                        ] as { id: TaskFilter; label: string }[]
                      ).map((filter) => (
                        <button
                          key={filter.id}
                          type="button"
                          onClick={() => setTaskFilter(filter.id)}
                          className={`px-2.5 py-1 rounded-lg font-bold text-xs transition-colors duration-150 shrink-0 ${
                            taskFilter === filter.id
                              ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                              : 'text-light-on-surface-variant hover:text-light-on-surface'
                          }`}
                        >
                          {filter.label}
                        </button>
                      ))}
                    </div>

                    {/* Tombol Tambah Tugas */}
                    <button
                      type="button"
                      onClick={() => setShowTaskForm((prev) => !prev)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-light-primary-container text-light-on-primary-container font-bold text-[13px] hover:bg-light-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-150 shrink-0"
                    >
                      <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
                      <span>Tambah Tugas</span>
                    </button>
                  </div>
                </div>

                {/* Form Tambah Tugas */}
                {showTaskForm && (
                  <form
                    onSubmit={handleAddTask}
                    className="p-3.5 rounded-2xl bg-light-surface-container-low border border-light-outline-variant flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
                  >
                    <input
                      type="text"
                      required
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      placeholder="Tulis tugas belajar baru..."
                      className="flex-1 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-medium text-sm px-3.5 py-2 outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                    <input
                      type="text"
                      value={newTaskDuration}
                      onChange={(e) => setNewTaskDuration(e.target.value)}
                      placeholder="Durasi (mis. 30 mnt)"
                      className="sm:w-36 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-medium text-sm px-3.5 py-2 outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-light-primary-container text-light-on-primary-container font-bold text-[13px] hover:bg-light-primary-hover transition-colors duration-150"
                    >
                      Simpan
                    </button>
                  </form>
                )}

                {/* Daftar Tugas */}
                <div className="flex flex-col gap-2">
                  {visibleTasks.length === 0 ? (
                    <p className="text-sm text-light-on-surface-variant text-center py-6">
                      Belum ada tugas pada kategori ini.
                    </p>
                  ) : (
                    visibleTasks.map((task) => (
                      <div
                        key={task.id}
                        className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-2xl border border-light-outline-variant transition-colors duration-150 ${
                          task.completed
                            ? 'bg-light-surface-container-low'
                            : 'bg-light-surface-container-lowest hover:bg-light-surface-container-low'
                        }`}
                      >
                        <label className="flex items-center gap-2.5 flex-1 min-w-0 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={task.completed}
                            onChange={() => toggleTask(task.id)}
                            className="sr-only peer"
                          />
                          <span
                            className={`w-5 h-5 shrink-0 rounded-[6px] border flex items-center justify-center transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-light-primary ${
                              task.completed
                                ? 'bg-light-primary-container border-light-primary-container text-light-on-primary-container'
                                : 'bg-light-surface-container-lowest border-light-outline'
                            }`}
                            aria-hidden="true"
                          >
                            {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </span>
                          <span
                            className={`font-medium text-sm truncate ${
                              task.completed
                                ? 'line-through text-light-on-surface-variant'
                                : 'text-light-on-surface'
                            }`}
                          >
                            {task.title}
                          </span>
                        </label>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono font-medium text-[13px] text-light-on-surface-variant tabular-nums">
                            {task.completed ? 'Selesai' : task.duration}
                          </span>
                          {task.source === 'ai' ? (
                            <span
                              role="status"
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-bold text-xs"
                            >
                              <Bot className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>AI Agent</span>
                            </span>
                          ) : (
                            <span
                              role="status"
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant border border-light-outline-variant font-bold text-xs"
                            >
                              <User className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Mandiri</span>
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Ringkasan Progres Tugas Harian */}
                <div className="mt-auto pt-4 border-t border-light-outline-variant flex flex-col gap-1.5">
                  <span className="font-bold text-xs text-light-on-surface-variant tabular-nums">
                    {completedTasksCount} dari {totalTasksCount} tugas selesai ({taskProgressPercent}%)
                  </span>
                  <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                    <div
                      className="h-full rounded-full bg-light-primary-container transition-all duration-200"
                      style={{ width: `${taskProgressPercent}%` }}
                    />
                  </div>
                </div>
              </section>
            </div>

            {/* 3. Kalender & Deadline Reminder (Horizontal di Bawah) */}
            <section
              aria-label="Kalender deadline reminder"
              className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-[24px] p-6 flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Calendar className="w-5 h-5 text-light-primary shrink-0" aria-hidden="true" />
                  <div>
                    <h2 className="font-bold text-[20px] leading-7 text-light-on-surface">
                      Kalender &amp; Deadline Reminder
                    </h2>
                    <p className="font-medium text-xs text-light-on-surface-variant">
                      Pilih tanggal untuk melihat atau mengisi pengingat deadline
                    </p>
                  </div>
                </div>
                <span className="font-bold text-base text-light-on-surface px-2">
                  Desember 2026
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                {/* Baris 7 Hari Kalender */}
                <div className="md:col-span-7 flex flex-col gap-2">
                  <div className="grid grid-cols-7 text-center gap-1">
                    {CALENDAR_DAYS.map((day) => (
                      <span
                        key={`label-${day.key}`}
                        className="font-bold text-xs text-light-on-surface-variant py-1"
                      >
                        {day.dayName}
                      </span>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-1 text-center">
                    {CALENDAR_DAYS.map((day) => {
                      const isSelected = day.key === selectedDateKey;
                      const hasReminder = (remindersByDate[day.key]?.length ?? 0) > 0;
                      return (
                        <button
                          key={day.key}
                          type="button"
                          onClick={() => setSelectedDateKey(day.key)}
                          aria-pressed={isSelected}
                          aria-label={day.fullLabel}
                          className={`h-11 rounded-xl font-mono font-medium text-[13px] flex flex-col items-center justify-center relative tabular-nums transition-colors duration-150 ${
                            isSelected
                              ? 'bg-light-secondary-container text-light-on-secondary-container font-semibold ring-1 ring-light-primary'
                              : day.isCurrentMonth
                                ? 'text-light-on-surface hover:bg-light-surface-container'
                                : 'text-light-on-surface-variant hover:bg-light-surface-container'
                          }`}
                        >
                          <span>{day.dayNumber}</span>
                          {hasReminder && (
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-light-primary-container absolute bottom-1"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Panel Detail Deadline Tanggal Terpilih */}
                <div className="md:col-span-5 flex flex-col gap-2.5 p-4 rounded-2xl bg-light-surface-container-low border border-light-outline-variant">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-light-on-surface">
                      {selectedDayInfo.fullLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowReminderForm((prev) => !prev)}
                      className="inline-flex items-center gap-1 text-light-primary font-bold text-xs hover:underline"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Tambah Reminder</span>
                    </button>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    {activeReminders.length === 0 ? (
                      <p className="font-medium text-xs text-light-on-surface-variant">
                        Belum ada deadline di tanggal ini.
                      </p>
                    ) : (
                      activeReminders.map((rem) => (
                        <div
                          key={rem.id}
                          className="p-2.5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-between gap-2"
                        >
                          <span className="font-medium text-xs text-light-on-surface">
                            {rem.title}
                          </span>
                          <span className="font-mono font-bold text-xs text-light-primary tabular-nums shrink-0">
                            {rem.time}
                          </span>
                        </div>
                      ))
                    )}
                  </div>

                  {showReminderForm && (
                    <form
                      onSubmit={handleAddReminder}
                      className="flex flex-col gap-1.5 pt-2 border-t border-light-outline-variant"
                    >
                      <input
                        type="text"
                        required
                        value={newReminderTitle}
                        onChange={(e) => setNewReminderTitle(e.target.value)}
                        placeholder="Judul deadline..."
                        className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-medium text-xs px-3 py-1.5 outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                      />
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={newReminderTime}
                          onChange={(e) => setNewReminderTime(e.target.value)}
                          placeholder="Jam (mis. 17:00)"
                          className="flex-1 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-medium text-xs px-3 py-1.5 outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                        />
                        <button
                          type="submit"
                          className="px-3.5 py-1.5 rounded-xl bg-light-primary-container text-light-on-primary-container font-bold text-xs hover:bg-light-primary-hover transition-colors duration-150"
                        >
                          Simpan
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </section>
          </main>
        )}

        {/* ================= HALAMAN PET PARK ================= */}
        {activeMenu === 'pet-park' && (
          <main className="flex flex-col gap-6">
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[24px] p-6 md:p-8 max-w-2xl">
              <div className="flex items-center justify-between gap-4 mb-1">
                <h1 className="font-bold text-2xl text-light-on-surface">Pet Park</h1>
                <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-bold text-xs">
                  EXP {petExp}/100
                </span>
              </div>
              <p className="text-sm text-light-on-surface-variant mb-6">
                Kustomisasi teman belajarmu. Selesaikan tugas harian untuk menambah EXP {petName}!
              </p>

              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div
                  className={`relative w-36 h-36 shrink-0 rounded-full border border-light-outline-variant ${petBg} flex items-center justify-center text-7xl`}
                >
                  <span>{petEmoji}</span>
                  {petAccessory && <span className="absolute -top-2 right-0 text-4xl">{petAccessory}</span>}
                </div>

                <div className="flex-1 w-full space-y-4">
                  <div>
                    <label
                      htmlFor="pet-name-input"
                      className="block text-xs font-bold text-light-on-surface-variant mb-1"
                    >
                      Nama Pet
                    </label>
                    <input
                      id="pet-name-input"
                      type="text"
                      value={petName}
                      onChange={(e) => setPetName(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-light-outline-variant bg-light-surface-container-low text-sm outline-none focus:border-light-primary"
                    />
                  </div>

                  <div>
                    <p className="text-xs font-bold text-light-on-surface-variant mb-2">Pilih Jenis Pet</p>
                    <div className="flex gap-2">
                      {PET_SPECIES.map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => setPetEmoji(emoji)}
                          className={`w-11 h-11 rounded-2xl text-2xl border transition-colors duration-150 ${
                            petEmoji === emoji
                              ? 'border-light-primary bg-light-secondary-container'
                              : 'border-light-outline-variant bg-light-surface-container-low'
                          }`}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-light-on-surface-variant mb-2">Warna Latar</p>
                    <div className="flex flex-wrap gap-2">
                      {PET_BG_OPTIONS.map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => setPetBg(opt.className)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${opt.className} ${
                            petBg === opt.className
                              ? 'border-light-primary text-light-on-surface'
                              : 'border-light-outline-variant text-light-on-surface-variant'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-light-on-surface-variant mb-2">Aksesoris</p>
                    <div className="flex flex-wrap gap-2">
                      {PET_ACCESSORIES.map((acc) => (
                        <button
                          key={acc.label}
                          type="button"
                          onClick={() => setPetAccessory(acc.icon)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors duration-150 ${
                            petAccessory === acc.icon
                              ? 'bg-light-primary-container text-light-on-primary-container border-light-primary-container'
                              : 'bg-light-surface-container-low text-light-on-surface-variant border-light-outline-variant'
                          }`}
                        >
                          {acc.icon} {acc.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => selectMenu('home')}
                className="mt-6 px-4 py-2 rounded-xl bg-light-primary-container text-light-on-primary-container font-bold text-sm hover:bg-light-primary-hover transition-colors duration-150"
              >
                Kembali ke Home
              </button>
            </section>
          </main>
        )}

        {/* ================= PLACEHOLDER MENU LAIN ================= */}
        {activeMenu !== 'home' && activeMenu !== 'pet-park' && (
          <main className="flex flex-col gap-6">
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[24px] p-6 md:p-8 max-w-2xl">
              <h1 className="font-bold text-2xl text-light-on-surface mb-2">
                {PAGE_DESCRIPTIONS[activeMenu].title}
              </h1>
              <p className="text-sm text-light-on-surface-variant mb-6">
                {PAGE_DESCRIPTIONS[activeMenu].description}
              </p>
              <button
                type="button"
                onClick={() => selectMenu('home')}
                className="px-4 py-2 rounded-xl bg-light-primary-container text-light-on-primary-container font-bold text-sm hover:bg-light-primary-hover transition-colors duration-150"
              >
                Kembali ke Home
              </button>
            </section>
          </main>
        )}
      </div>
    </div>
  );
}
