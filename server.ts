import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import Papa from "papaparse";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // --- MOCK DATA FALLBACK (Untuk Demo jika API belum di-set) ---
  const mockDatabase = {
    "0085091717": {
      nisn: "0085091717",
      nis: "6969",
      nama: "Dewi Puspita Sari",
      kelas: "XII IPS 3",
      jenisKelamin: "Perempuan",
      tempatLahir: "Bumi",
      tanggalLahir: "7 Februari 2007",
      agama: "Kristen",
      namaAyah: "Tn. Ironi",
      namaIbu: "Ibu Sari",
      namaWali: "-",
      alamat: "Jl. Merdeka No. 45, Jakarta",
      kontakWali: "81234567890",
      fotoId: "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs", 
      nilai: {
        semester1: 89.50,
        semester2: 92.20,
        semester3: 90.00,
        semester4: 91.50,
        semester5: 93.00,
        rataRata: 91.24,
        totalAkhir: 456.2
      }
    }
  };

  // --- FUNGSI KONVERSI GOOGLE DRIVE ID KE URL ---
  const convertDriveIdToUrl = (fileId: string) => {
    if (!fileId) return null;
    // Ekstrak ID jika user memasukkan link lengkap
    const match = fileId.match(/[-\w]{25,}/);
    const id = match ? match[0] : fileId;
    // Menggunakan format lh3.googleusercontent.com yang lebih stabil untuk gambar
    return `https://lh3.googleusercontent.com/d/${id}`;
  };

  // --- MIDDLEWARE RATE LIMITING (Simulasi) ---
  const requestCounts = new Map<string, { count: number, resetTime: number }>();
  const RATE_LIMIT = 10;
  const WINDOW_MS = 60 * 1000;

  const rateLimiter = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const record = requestCounts.get(ip);

    if (!record || now > record.resetTime) {
      requestCounts.set(ip, { count: 1, resetTime: now + WINDOW_MS });
      next();
    } else if (record.count < RATE_LIMIT) {
      record.count++;
      next();
    } else {
      res.status(429).json({ error: "Terlalu banyak permintaan. Silakan coba lagi nanti." });
    }
  };

  // --- FUNGSI UNTUK MENGAMBIL DATA DARI GOOGLE SHEETS (PUBLIK) ---
  async function fetchSheetData(spreadsheetId: string, sheetName: string) {
    // Menggunakan endpoint Google Visualization API untuk mengekspor sheet sebagai CSV
    const url = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:csv&sheet=${sheetName}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Gagal mengambil data dari sheet ${sheetName}`);
    }
    
    const csvText = await response.text();
    
    // Parse CSV menjadi JSON (Array of Objects)
    const parsed = Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true,
    });
    
    return parsed.data as any[];
  }

  // --- API ENDPOINTS ---
  app.use(express.json());

  app.get("/api/student/:nisn", rateLimiter, async (req, res) => {
    const { nisn } = req.params;
    
    if (!nisn || nisn.length < 5) {
      return res.status(400).json({ error: "Format NISN tidak valid" });
    }

    try {
      // Mengambil ID dari environment variable, atau fallback ke ID yang Anda berikan
      const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID || "1tDda5voZlI5hSgkE9sbYjLa3RIk4Q9aVyZ47ixuEXD4";
      let studentData: any = null;

      // Jika Spreadsheet ID tersedia, ambil data dari Google Sheets
      if (spreadsheetId) {
        try {
          // Mengambil data dari kedua sheet secara paralel
          const [siswaRows, nilaiRows] = await Promise.all([
            fetchSheetData(spreadsheetId, 'DataSiswa'),
            fetchSheetData(spreadsheetId, 'Nilai')
          ]);

          // Mencari siswa berdasarkan NISN
          const studentRow = siswaRows.find(row => row.NISN === nisn);
          
          if (studentRow) {
            // Mencari nilai berdasarkan NISN
            const nilaiRow = nilaiRows.find(row => row.NISN === nisn) || {};
            
            const parseIndoFloat = (val: any) => {
              if (typeof val === 'number') return val;
              if (!val) return 0;
              const strVal = val.toString().replace(',', '.');
              const parsed = parseFloat(strVal);
              return isNaN(parsed) ? 0 : parsed;
            };

            const s1 = parseIndoFloat(nilaiRow.Semester1 || nilaiRow.semester1);
            const s2 = parseIndoFloat(nilaiRow.Semester2 || nilaiRow.semester2);
            const s3 = parseIndoFloat(nilaiRow.Semester3 || nilaiRow.semester3);
            const s4 = parseIndoFloat(nilaiRow.Semester4 || nilaiRow.semester4);
            const s5 = parseIndoFloat(nilaiRow.Semester5 || nilaiRow.semester5);
            
            const totalAkhir = parseIndoFloat(nilaiRow.TotalAkhir || nilaiRow.totalAkhir || nilaiRow['Total Akhir'] || nilaiRow['Total']) || (s1 + s2 + s3 + s4 + s5);

            let rataRata = parseIndoFloat(nilaiRow.RataRata || nilaiRow['Rata-Rata'] || nilaiRow['Rata-rata'] || nilaiRow.rataRata);
            if (!rataRata && (s1 || s2 || s3 || s4 || s5)) {
              const count = [s1, s2, s3, s4, s5].filter(v => v > 0).length;
              rataRata = count > 0 ? totalAkhir / count : 0;
            }

            const fotoId = studentRow.FotoID || studentRow.FotoId || studentRow.foto || studentRow.Foto || studentRow.fotoId || '';

            studentData = {
              nisn: studentRow.NISN || studentRow.nisn || '',
              nis: studentRow.NIS || studentRow.nis || '',
              nama: studentRow.Nama || studentRow.nama || '',
              kelas: studentRow.Kelas || studentRow.kelas || '',
              jenisKelamin: studentRow.JenisKelamin || studentRow.jenisKelamin || '',
              tempatLahir: studentRow.TempatLahir || studentRow.tempatLahir || '',
              tanggalLahir: studentRow.TanggalLahir || studentRow.tanggalLahir || '',
              agama: studentRow.Agama || studentRow.agama || '',
              namaAyah: studentRow.NamaAyah || studentRow.namaAyah || '',
              namaIbu: studentRow.NamaIbu || studentRow.namaIbu || '',
              namaWali: studentRow.NamaWali || studentRow.namaWali || '',
              alamat: studentRow.Alamat || studentRow.alamat || '',
              kontakWali: studentRow.KontakWali || studentRow.kontakWali || '',
              fotoId: fotoId,
              nilai: {
                semester1: s1,
                semester2: s2,
                semester3: s3,
                semester4: s4,
                semester5: s5,
                rataRata: rataRata,
                totalAkhir: totalAkhir,
              }
            };
          }
        } catch (sheetError) {
          console.error("Google Sheets Fetch Error:", sheetError);
          return res.status(500).json({ 
            error: "Gagal mengambil data dari Google Sheets. Pastikan Spreadsheet ID benar dan akses di-set ke 'Anyone with the link can view'." 
          });
        }
      } else {
        // Jika ID belum diatur, gunakan Mock Data sebagai fallback
        console.warn("Google Sheets ID not found. Using mock data.");
        studentData = mockDatabase[nisn as keyof typeof mockDatabase] || null;
        
        // Jika user mencari NISN selain data mock dan belum setup ID
        if (!studentData && nisn !== "0085091717") {
           return res.status(503).json({ 
             error: "Google Sheets ID belum dikonfigurasi. Silakan atur Environment Variable (GOOGLE_SPREADSHEET_ID) terlebih dahulu, atau gunakan NISN '0085091717' untuk demo." 
           });
        }
      }

      if (studentData) {
        const responseData = {
          ...studentData,
          fotoUrl: convertDriveIdToUrl(studentData.fotoId)
        };
        res.json(responseData);
      } else {
        res.status(404).json({ error: "Data siswa tidak ditemukan" });
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Terjadi kesalahan pada server" });
    }
  });

  // --- VITE MIDDLEWARE UNTUK FRONTEND ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
