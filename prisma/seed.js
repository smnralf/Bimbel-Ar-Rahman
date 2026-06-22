const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');


const prisma = new PrismaClient();

async function main() {
  console.log("Menghapus data lama...");
  // Hapus data lama agar tidak tumpang tindih
  await prisma.transaction.deleteMany();
  await prisma.inventory.deleteMany();
  await prisma.classStudent.deleteMany();
  await prisma.schedule.deleteMany();
  await prisma.class.deleteMany();
  await prisma.student.deleteMany();
  await prisma.parentProfile.deleteMany();
  await prisma.tentorProfile.deleteMany();
  await prisma.user.deleteMany();

  console.log("Membuat akun default...");
  const password = await bcrypt.hash('123456', 10);

  const owner = await prisma.user.create({
    data: { email: 'owner@arrahman.com', password: password, fullName: 'Owner Arrahman', role: 'OWNER' },
  });

  const tentorUser = await prisma.user.create({
    data: { email: 'tentor@arrahman.com', password: password, fullName: 'Kak Putri Mei', role: 'TENTOR' },
  });

  const tentorProfile = await prisma.tentorProfile.create({
    data: { userId: tentorUser.id, specialization: 'Matematika', bank: 'BCA', accountNumber: '123456789' }
  });

  const parentUser = await prisma.user.create({
    data: { email: 'parent@arrahman.com', password: password, fullName: 'Orang Tua Siswa', role: 'PARENT' },
  });

  const parentProfile = await prisma.parentProfile.create({
    data: { userId: parentUser.id }
  });

  console.log("Menyuntikkan 10 data siswa...");
  const students = [];
  for (let i = 1; i <= 10; i++) {
    const student = await prisma.student.create({
      data: {
        parentId: parentProfile.id,
        nis: `2024${i.toString().padStart(3, '0')}`,
        fullName: `Siswa Dummy ${i}`,
        originSchool: `SDN ${i} Jakarta`,
        gradeLevel: `${(i % 6) + 1}`,
        program: i % 2 === 0 ? 'Calistung' : 'SD 4-6',
        classType: 'Reguler',
        frequency: 3,
        monthlyFee: 150000,
        registrationPaid: true,
        modulePaid: true,
      }
    });
    students.push(student);
  }

  console.log("Menyuntikkan data kelas dan jadwal...");
  const kelas = await prisma.class.create({
    data: {
      name: 'Kelas Reguler A',
      level: 'SD 4-6',
      tentorId: tentorProfile.id,
      capacity: 15,
    }
  });

  // Assign 5 students to class
  for (let i = 0; i < 5; i++) {
    await prisma.classStudent.create({
      data: { classId: kelas.id, studentId: students[i].id }
    });
  }

  // Create some schedules and their LogKbm / Attendance
  const today = new Date();
  for (let i = 0; i < 5; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - (i * 2)); // Setiap 2 hari yang lalu
    
    const isDone = i !== 0; // Yang hari ini 'terjadwal', selebihnya 'selesai'
    const schedule = await prisma.schedule.create({
      data: {
        classId: kelas.id,
        date: d,
        startTime: new Date(`${d.toISOString().split('T')[0]}T15:00:00Z`),
        endTime: new Date(`${d.toISOString().split('T')[0]}T16:30:00Z`),
        status: isDone ? 'selesai' : 'terjadwal'
      }
    });

    if (isDone) {
      await prisma.logKbm.create({
        data: {
          scheduleId: schedule.id,
          materialTaught: `Materi Pelajaran Bab ${i}`,
          tentorNotes: `Semua siswa sangat aktif dalam memahami Bab ${i}.`
        }
      });

      for (let j = 0; j < 5; j++) {
        await prisma.attendance.create({
          data: {
            scheduleId: schedule.id,
            studentId: students[j].id,
            status: j === i ? 'izin' : 'hadir', // ada variasi yang izin
            notes: j === i ? 'Acara keluarga' : ''
          }
        });
      }
    }
  }

  console.log("Menyuntikkan 10 data transaksi keuangan...");
  const categoriesIn = ['SPP', 'Pendaftaran', 'Modul'];
  const categoriesOut = ['Gaji Tentor', 'Operasional', 'Listrik', 'ATK'];
  for (let i = 1; i <= 10; i++) {
    const isPemasukan = i % 2 !== 0;
    const d = new Date(today);
    d.setDate(d.getDate() - (i * 2));
    await prisma.transaction.create({
      data: {
        type: isPemasukan ? 'PEMASUKAN' : 'PENGELUARAN',
        category: isPemasukan ? categoriesIn[i % categoriesIn.length] : categoriesOut[i % categoriesOut.length],
        amount: isPemasukan ? 150000 : 50000,
        description: `Transaksi dummy ${i}`,
        date: d
      }
    });
  }

  console.log("Menyuntikkan 10 data inventaris...");
  const items = ['Spidol Marker', 'Penghapus Papan', 'Papan Tulis', 'Meja Siswa', 'Kursi Siswa', 'Buku Modul MTK', 'Buku Modul IPA', 'Proyektor', 'AC', 'Kipas Angin'];
  for (let i = 0; i < 10; i++) {
    await prisma.inventory.create({
      data: {
        itemName: items[i],
        quantity: Math.floor(Math.random() * 20) + 1,
        condition: i % 4 === 0 ? 'perbaikan' : (i % 5 === 0 ? 'rusak' : 'baik'),
        location: `Ruang ${Math.floor(Math.random() * 3) + 1}`
      }
    });
  }

  console.log('✅ Semua data dummy berhasil disuntikkan!');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
