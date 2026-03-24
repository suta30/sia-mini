import { useState, useEffect } from 'react';
import { GraduationCap, Moon, Sun, AlertCircle } from 'lucide-react';
import SearchHome from './components/SearchHome';
import StudentProfile, { StudentData } from './components/StudentProfile';
import DataFlowBackground from './components/DataFlowBackground';

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [studentData, setStudentData] = useState<StudentData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize theme
  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
    }
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleSearch = async (nisn: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/student/${nisn}`);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Terjadi kesalahan saat mengambil data');
      }
      
      setStudentData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan yang tidak diketahui');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 dark:from-emerald-950 dark:to-teal-950 print:bg-white print:bg-none text-zinc-900 dark:text-zinc-50 transition-colors duration-300 font-sans selection:bg-emerald-200 selection:text-emerald-900 relative flex flex-col">
      <DataFlowBackground className="fixed inset-0 print:hidden" />
      
      {/* Header */}
      <header className="print:hidden w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
          <GraduationCap size={28} strokeWidth={2.5} />
          <span className="text-xl font-bold tracking-tight">PortalSiswa</span>
        </div>
        
        <button 
          onClick={toggleTheme}
          className="p-2.5 rounded-full bg-white/80 dark:bg-zinc-800/80 backdrop-blur-sm border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-white dark:hover:bg-zinc-700 transition-colors shadow-sm"
          aria-label="Toggle theme"
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-grow w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 print:p-0 flex flex-col items-center relative z-10">
        
        {/* View Routing */}
        {!studentData ? (
          <SearchHome onSearch={handleSearch} isLoading={isLoading} error={error} />
        ) : (
          <StudentProfile data={studentData} onBack={() => setStudentData(null)} />
        )}

      </main>
      
      {/* Footer */}
      <footer className="print:hidden w-full py-6 text-center text-sm text-zinc-600 dark:text-zinc-400 relative z-10 mt-auto">
        <p>
          Copyright 2026 by{' '}
          <a 
            href="https://p-suta.my.id" 
            target="_blank" 
            rel="noopener noreferrer"
            className="font-medium text-emerald-700 dark:text-emerald-400 hover:underline transition-all"
          >
            Pak Suta
          </a>
        </p>
      </footer>

    </div>
  );
}
