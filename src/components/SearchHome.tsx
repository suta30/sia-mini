import React, { useState } from 'react';
import { Search, User, PieChart, Smartphone, FileSearch, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SearchHomeProps {
  onSearch: (nisn: string) => void;
  isLoading: boolean;
  error?: string | null;
}

export default function SearchHome({ onSearch, isLoading, error }: SearchHomeProps) {
  const [nisn, setNisn] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (nisn.trim()) {
      onSearch(nisn.trim());
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 w-full max-w-5xl mx-auto relative z-10"
    >
      
      <div className="text-center mb-12 max-w-2xl">
        <motion.h1 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="text-3xl sm:text-4xl md:text-5xl font-bold text-zinc-900 dark:text-white mb-4 tracking-tight"
        >
          Akses Data Akademik Anda<br />Dengan Mudah & Cepat
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-zinc-600 dark:text-zinc-300 text-sm sm:text-base"
        >
          Selamat datang di Portal Data Siswa. Masukkan NISN Anda di bawah ini untuk melihat profil lengkap secara <span className="italic">real-time</span>.
        </motion.p>
      </div>

      <motion.form 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        onSubmit={handleSubmit} 
        className="w-full max-w-xl mb-16 relative"
      >
        <div className="relative flex items-center w-full h-14 rounded-full bg-white/80 dark:bg-zinc-800/80 backdrop-blur-md shadow-lg border border-zinc-200/50 dark:border-zinc-700/50 overflow-hidden focus-within:ring-2 focus-within:ring-emerald-500 focus-within:border-transparent transition-all">
          <div className="pl-5 text-zinc-400">
            <Search size={20} />
          </div>
          <input
            type="text"
            value={nisn}
            onChange={(e) => setNisn(e.target.value)}
            placeholder="Masukkan NISN Siswa..."
            className="w-full h-full py-2 pl-3 pr-32 bg-transparent text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !nisn.trim()}
            className="absolute right-1.5 top-1.5 bottom-1.5 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-full transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center overflow-hidden"
          >
            <AnimatePresence mode="wait">
              {isLoading ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  className="flex items-center gap-2"
                >
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Mencari...</span>
                </motion.div>
              ) : (
                <motion.span
                  key="text"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  Cari Data
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
        
        {/* Cool Scanning Animation when Loading */}
        <AnimatePresence>
          {isLoading && (
            <motion.div 
              initial={{ opacity: 0, height: 0, y: 0 }}
              animate={{ opacity: 1, height: 120, y: 20 }}
              exit={{ opacity: 0, height: 0, y: 0 }}
              className="absolute -bottom-32 left-0 right-0 flex justify-center items-center overflow-hidden"
            >
              <div className="relative flex items-center justify-center w-full max-w-xs">
                {/* Person Icon */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="text-emerald-600 dark:text-emerald-400 relative z-10"
                >
                  <User size={48} strokeWidth={1.5} />
                </motion.div>
                
                {/* Magnifying Glass scanning around */}
                <motion.div
                  animate={{ 
                    x: [-40, 40, -40],
                    y: [-10, 10, -10],
                    rotate: [-15, 15, -15]
                  }}
                  transition={{ 
                    repeat: Infinity, 
                    duration: 2, 
                    ease: "easeInOut" 
                  }}
                  className="absolute text-emerald-500/80 dark:text-emerald-400/80 z-20"
                >
                  <Search size={32} strokeWidth={2.5} />
                </motion.div>
                
                {/* Data particles */}
                <motion.div
                  animate={{ y: [0, -20], opacity: [0, 1, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5, delay: 0.2 }}
                  className="absolute right-1/4 top-0 text-emerald-400/60"
                >
                  <FileSearch size={16} />
                </motion.div>
                <motion.div
                  animate={{ y: [0, -20], opacity: [0, 1, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5, delay: 0.8 }}
                  className="absolute left-1/4 top-4 text-emerald-400/60"
                >
                  <FileSearch size={12} />
                </motion.div>
                
                {/* Text */}
                <motion.p
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="absolute -bottom-8 text-sm font-medium text-emerald-700 dark:text-emerald-400"
                >
                  Mencari data siswa...
                </motion.p>
              </div>
            </motion.div>
          )}

          {/* Error Message */}
          {!isLoading && error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute -bottom-16 left-0 right-0 flex justify-center"
            >
              <div className="px-4 py-2 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 flex items-center gap-2 text-red-600 dark:text-red-400 shadow-sm">
                <AlertCircle size={16} className="shrink-0" />
                <p className="text-sm font-medium">{error}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.form>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
        className={`grid grid-cols-1 md:grid-cols-3 gap-6 w-full transition-all duration-500 ${isLoading ? 'opacity-0 translate-y-8 pointer-events-none' : 'opacity-100'}`}
      >
        {/* Feature 1 */}
        <div className="bg-white/60 dark:bg-zinc-800/60 backdrop-blur-sm rounded-2xl p-8 text-center border border-zinc-100/50 dark:border-zinc-700/50 shadow-sm hover:shadow-md transition-shadow">
          <div className="mx-auto w-12 h-12 bg-emerald-50 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mb-4 text-emerald-600 dark:text-emerald-400">
            <User size={24} />
          </div>
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-2">Profil Lengkap</h3>
          <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
            Lihat data diri dan kontak wali yang terdaftar.
          </p>
        </div>

        {/* Feature 2 */}
        <div className="bg-white/60 dark:bg-zinc-800/60 backdrop-blur-sm rounded-2xl p-8 text-center border border-zinc-100/50 dark:border-zinc-700/50 shadow-sm hover:shadow-md transition-shadow">
          <div className="mx-auto w-12 h-12 bg-emerald-50 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mb-4 text-emerald-600 dark:text-emerald-400">
            <PieChart size={24} />
          </div>
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-2">Rekap Nilai</h3>
          <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
            Pantau rata-rata nilai semester dan total akhir.
          </p>
        </div>

        {/* Feature 3 */}
        <div className="bg-white/60 dark:bg-zinc-800/60 backdrop-blur-sm rounded-2xl p-8 text-center border border-zinc-100/50 dark:border-zinc-700/50 shadow-sm hover:shadow-md transition-shadow">
          <div className="mx-auto w-12 h-12 bg-emerald-50 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mb-4 text-emerald-600 dark:text-emerald-400">
            <Smartphone size={24} />
          </div>
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-2">Akses Mudah</h3>
          <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
            Dapat diakses kapan saja melalui perangkat apa saja.
          </p>
        </div>
      </motion.div>

    </motion.div>
  );
}
