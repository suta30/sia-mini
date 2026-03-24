import React, { useRef, useState } from 'react';
import { ArrowLeft, IdCard, User, MapPin, Users, Phone, BookOpen, Printer, Loader2 } from 'lucide-react';
import { toJpeg } from 'html-to-image';
import { jsPDF } from 'jspdf';

export interface StudentData {
  nisn: string;
  nis: string;
  nama: string;
  kelas: string;
  jenisKelamin: string;
  tempatLahir: string;
  tanggalLahir: string;
  agama: string;
  namaAyah: string;
  namaIbu: string;
  namaWali: string;
  alamat: string;
  kontakWali: string;
  fotoUrl: string | null;
  nilai: {
    semester1: number;
    semester2: number;
    semester3: number;
    semester4: number;
    semester5: number;
    rataRata: number;
    totalAkhir: number;
  };
}

interface StudentProfileProps {
  data: StudentData;
  onBack: () => void;
}

export default function StudentProfile({ data, onBack }: StudentProfileProps) {
  const printRef = useRef<HTMLDivElement>(null);
  const [isPrinting, setIsPrinting] = useState(false);

  const handlePrint = async () => {
    if (!printRef.current) return;
    
    setIsPrinting(true);
    try {
      await document.fonts.ready;
      const element = printRef.current;
      
      // Temporarily make it visible for capture
      element.style.display = 'block';

      // Capture the element as a JPEG image using html-to-image
      const dataUrl = await toJpeg(element, {
        quality: 0.85,
        pixelRatio: 1.5,
        backgroundColor: '#ffffff',
        style: {
          transform: 'scale(1)',
          transformOrigin: 'top left',
        }
      });

      // Hide it again
      element.style.display = 'none';

      // Create PDF
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const margin = 15;
      
      // Calculate image dimensions to fit in PDF
      const imgProps = pdf.getImageProperties(dataUrl);
      const availableWidth = pdfWidth - (margin * 2);
      const imgWidth = availableWidth;
      const imgHeight = (imgProps.height * imgWidth) / imgProps.width;

      pdf.addImage(dataUrl, 'JPEG', margin, margin, imgWidth, imgHeight);
      pdf.save(`Profil_${data.nama.replace(/\s+/g, '_')}_${data.nisn}.pdf`);

    } catch (err) {
      console.error('Error generating PDF:', err);
      alert('Gagal membuat PDF. Silakan coba lagi.');
    } finally {
      setIsPrinting(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500 relative z-10">
      
      <div className="print:hidden flex justify-between items-center mb-6">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white px-4 py-2 rounded-full bg-white/80 dark:bg-zinc-800/80 backdrop-blur-md border border-zinc-200 dark:border-zinc-700 shadow-sm transition-colors"
        >
          <ArrowLeft size={16} />
          Kembali ke Pencarian
        </button>

        <button 
          onClick={handlePrint}
          disabled={isPrinting}
          className="flex items-center gap-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 px-4 py-2 rounded-full shadow-sm transition-colors"
        >
          {isPrinting ? <Loader2 size={16} className="animate-spin" /> : <Printer size={16} />}
          {isPrinting ? 'Memproses PDF...' : 'Cetak PDF'}
        </button>
      </div>

      {/* Web UI - Hidden during print */}
      <div className="bg-white/90 dark:bg-zinc-800/90 backdrop-blur-md rounded-3xl shadow-xl border border-zinc-200/50 dark:border-zinc-700/50 overflow-hidden">
        <div className="p-6 sm:p-10 flex flex-col md:flex-row gap-8 lg:gap-12">
          
          {/* Left Column: Photo */}
          <div className="w-full md:w-1/4 flex-shrink-0 flex justify-center md:justify-start">
            <div className="w-32 h-40 sm:w-40 sm:h-52 md:w-48 md:h-64 rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-700 border border-zinc-200 dark:border-zinc-600 shadow-inner relative">
              {data.fotoUrl ? (
                <img 
                  src={data.fotoUrl} 
                  alt={`Foto ${data.nama}`} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-400">
                  <User size={64} />
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Details */}
          <div className="w-full md:w-2/3 lg:w-3/4 flex flex-col">
            
            <div className="mb-8 text-center md:text-left">
              <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white mb-3">
                {data.nama}
              </h2>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-800/50">
                {data.kelas}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-8 mb-8">
              <DetailItem icon={<IdCard size={16} />} label="NISN / NIS" value={`${data.nisn} / ${data.nis}`} />
              <DetailItem icon={<User size={16} />} label="Jenis Kelamin" value={data.jenisKelamin} />
              <DetailItem icon={<MapPin size={16} />} label="Tempat, Tgl Lahir" value={`${data.tempatLahir}, ${data.tanggalLahir}`} />
              <DetailItem icon={<BookOpen size={16} />} label="Agama" value={data.agama} />
            </div>

            {/* Orang Tua / Wali Section */}
            <div className="mb-10">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white mb-4 uppercase tracking-wider flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-700 pb-2">
                <Users size={16} className="text-emerald-600 dark:text-emerald-400" />
                Data Orang Tua & Wali
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-8">
                <DetailItem icon={<User size={16} />} label="Nama Ayah" value={data.namaAyah || '-'} />
                <DetailItem icon={<User size={16} />} label="Nama Ibu" value={data.namaIbu || '-'} />
                <DetailItem icon={<User size={16} />} label="Nama Wali" value={data.namaWali || '-'} />
                <DetailItem icon={<Phone size={16} />} label="Kontak Wali" value={data.kontakWali || '-'} />
                <div className="sm:col-span-2">
                  <DetailItem icon={<MapPin size={16} />} label="Alamat" value={data.alamat || '-'} />
                </div>
              </div>
            </div>

            {/* Grades Section */}
            <div className="mt-auto bg-zinc-50/80 dark:bg-zinc-900/50 rounded-2xl p-6 border border-zinc-100 dark:border-zinc-800">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white mb-4 uppercase tracking-wider text-center border-b border-zinc-200 dark:border-zinc-700 pb-2">
                Rekap Nilai Akademik
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-7 gap-4 text-center divide-x divide-zinc-200 dark:divide-zinc-700 mb-6">
                <div>
                  <p className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400 mb-1 uppercase tracking-wider">Smt 1</p>
                  <p className="text-lg font-bold text-zinc-800 dark:text-zinc-200">{parseFloat(data.nilai.semester1.toFixed(2))}</p>
                </div>
                <div>
                  <p className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400 mb-1 uppercase tracking-wider">Smt 2</p>
                  <p className="text-lg font-bold text-zinc-800 dark:text-zinc-200">{parseFloat(data.nilai.semester2.toFixed(2))}</p>
                </div>
                <div>
                  <p className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400 mb-1 uppercase tracking-wider">Smt 3</p>
                  <p className="text-lg font-bold text-zinc-800 dark:text-zinc-200">{parseFloat(data.nilai.semester3.toFixed(2))}</p>
                </div>
                <div>
                  <p className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400 mb-1 uppercase tracking-wider">Smt 4</p>
                  <p className="text-lg font-bold text-zinc-800 dark:text-zinc-200">{parseFloat(data.nilai.semester4.toFixed(2))}</p>
                </div>
                <div>
                  <p className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400 mb-1 uppercase tracking-wider">Smt 5</p>
                  <p className="text-lg font-bold text-zinc-800 dark:text-zinc-200">{parseFloat(data.nilai.semester5.toFixed(2))}</p>
                </div>
                <div className="col-span-1 bg-teal-50 dark:bg-teal-900/20 rounded-lg py-1">
                  <p className="text-[10px] font-bold text-teal-600 dark:text-teal-400 mb-1 uppercase tracking-wider">Total</p>
                  <p className="text-xl font-black text-teal-700 dark:text-teal-300">{parseFloat(data.nilai.totalAkhir.toFixed(2))}</p>
                </div>
                <div className="col-span-1 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg py-1">
                  <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 mb-1 uppercase tracking-wider">Rata-rata</p>
                  <p className="text-xl font-black text-emerald-700 dark:text-emerald-300">{parseFloat(data.nilai.rataRata.toFixed(2))}</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
      
      {/* Hidden Print Template */}
      <div className="absolute left-[-9999px] top-[-9999px]">
        <div ref={printRef} className="w-[794px] bg-white text-black p-12 font-sans" style={{ display: 'none' }}>
          {/* Header */}
          <div className="text-center border-b-2 border-black pb-4 mb-6">
            <h1 className="text-2xl font-bold uppercase tracking-widest">Profil Peserta Didik</h1>
            <p className="text-sm text-gray-600 mt-1">Portal Informasi Siswa Terpadu</p>
          </div>

          {/* Content */}
          <div className="flex gap-8 mb-8">
            {/* Photo */}
            <div className="w-32 h-40 border-2 border-gray-300 flex items-center justify-center bg-gray-50 overflow-hidden">
              {data.fotoUrl ? (
                <img src={data.fotoUrl} alt={data.nama} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <User size={48} className="text-gray-400" />
              )}
            </div>
            
            {/* Info */}
            <div className="flex-1">
              <table className="w-full text-sm">
                <tbody>
                  <tr><td className="w-1/3 py-1.5 font-semibold text-gray-700">Nama Lengkap</td><td className="py-1.5 font-bold">: {data.nama}</td></tr>
                  <tr><td className="py-1.5 font-semibold text-gray-700">NISN / NIS</td><td className="py-1.5">: {data.nisn} / {data.nis}</td></tr>
                  <tr><td className="py-1.5 font-semibold text-gray-700">Kelas</td><td className="py-1.5">: {data.kelas}</td></tr>
                  <tr><td className="py-1.5 font-semibold text-gray-700">Jenis Kelamin</td><td className="py-1.5">: {data.jenisKelamin}</td></tr>
                  <tr><td className="py-1.5 font-semibold text-gray-700">Tempat, Tgl Lahir</td><td className="py-1.5">: {data.tempatLahir}, {data.tanggalLahir}</td></tr>
                  <tr><td className="py-1.5 font-semibold text-gray-700">Agama</td><td className="py-1.5">: {data.agama}</td></tr>
                  <tr><td className="py-1.5 font-semibold text-gray-700 align-top">Alamat</td><td className="py-1.5 align-top">: {data.alamat}</td></tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Orang Tua */}
          <div className="mb-8">
            <h2 className="text-lg font-bold border-b border-gray-300 mb-3 pb-1 uppercase tracking-wider">Data Orang Tua / Wali</h2>
            <table className="w-full text-sm">
              <tbody>
                <tr><td className="w-1/4 py-1.5 font-semibold text-gray-700">Nama Ayah</td><td className="py-1.5">: {data.namaAyah || '-'}</td></tr>
                <tr><td className="py-1.5 font-semibold text-gray-700">Nama Ibu</td><td className="py-1.5">: {data.namaIbu || '-'}</td></tr>
                <tr><td className="py-1.5 font-semibold text-gray-700">Nama Wali</td><td className="py-1.5">: {data.namaWali || '-'}</td></tr>
                <tr><td className="py-1.5 font-semibold text-gray-700">Kontak Wali</td><td className="py-1.5">: {data.kontakWali || '-'}</td></tr>
              </tbody>
            </table>
          </div>

          {/* Nilai */}
          <div>
            <h2 className="text-lg font-bold border-b border-gray-300 mb-3 pb-1 uppercase tracking-wider">Rekap Nilai Akademik</h2>
            <table className="w-full text-sm border-collapse border border-gray-300 text-center">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-300 py-2.5 font-semibold text-gray-700">Semester 1</th>
                  <th className="border border-gray-300 py-2.5 font-semibold text-gray-700">Semester 2</th>
                  <th className="border border-gray-300 py-2.5 font-semibold text-gray-700">Semester 3</th>
                  <th className="border border-gray-300 py-2.5 font-semibold text-gray-700">Semester 4</th>
                  <th className="border border-gray-300 py-2.5 font-semibold text-gray-700">Semester 5</th>
                  <th className="border border-gray-300 py-2.5 font-bold text-black">Total</th>
                  <th className="border border-gray-300 py-2.5 font-bold text-black">Rata-rata</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-gray-300 py-3">{parseFloat(data.nilai.semester1.toFixed(2))}</td>
                  <td className="border border-gray-300 py-3">{parseFloat(data.nilai.semester2.toFixed(2))}</td>
                  <td className="border border-gray-300 py-3">{parseFloat(data.nilai.semester3.toFixed(2))}</td>
                  <td className="border border-gray-300 py-3">{parseFloat(data.nilai.semester4.toFixed(2))}</td>
                  <td className="border border-gray-300 py-3">{parseFloat(data.nilai.semester5.toFixed(2))}</td>
                  <td className="border border-gray-300 py-3 font-bold">{parseFloat(data.nilai.totalAkhir.toFixed(2))}</td>
                  <td className="border border-gray-300 py-3 font-bold">{parseFloat(data.nilai.rataRata.toFixed(2))}</td>
                </tr>
              </tbody>
            </table>
          </div>
          
          {/* Footer */}
          <div className="mt-12 text-right text-sm text-gray-600">
            <p>Dicetak pada: {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailItem({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 mb-1">
        {icon}
        <span className="text-xs font-medium uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-zinc-900 dark:text-zinc-200 font-medium">{value}</p>
    </div>
  );
}
