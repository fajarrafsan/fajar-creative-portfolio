import type { CaseCodeKey } from "@/app/lib/case-code";
import { dual, type Dual } from "@/app/lib/dual";

/**
 * The longer story of each large project, for `/proyek/<slug>`.
 *
 * Everything here was read from the repositories on 2026-12-26: the steps and
 * the reasons from the code, the counts by counting. When a repository moves
 * on, update the text together with `case-code.ts`.
 */
export type Decision = {
  title: Dual;
  why: Dual;
  /** Lines from the public repository, or a screen when the repository is private. */
  code?: CaseCodeKey;
  shot?: string;
};

export type Case = {
  slug: string;
  /** Matches `variant` in `content.ts`. */
  variant: string;
  summary: Dual;
  flowTitle: Dual;
  flow: Dual[];
  decisions: Decision[];
  /** Keys in `lib/covers`: the opening screen, then a pair further down. */
  lead: string;
  shots: { key: string; caption: Dual }[];
  /** Counted from the code, written as one sentence. */
  count: Dual;
  open: Dual[];
};

export const cases: Case[] = [
  {
    slug: "warta",
    variant: "warta",
    summary: dual(
      "Situs artikel untuk pembaca, penulis, dan admin. Penulis bisa menjadwalkan tulisan, pembaca berkomentar dan mengikuti penulis, admin mengurus kategori dan komentar yang dilaporkan.",
      "An article site for readers, authors, and admins. Authors can schedule a piece, readers comment and follow authors, and admins look after categories and reported comments.",
    ),
    flowTitle: dual("Perjalanan satu artikel yang dijadwalkan", "The life of one scheduled article"),
    flow: [
      dual("Penulis memilih waktu terbit di editor.", "The author picks a publish time in the editor."),
      dual("Server memeriksanya lagi: harus di masa depan, paling jauh satu tahun.", "The server checks it again: it must be in the future, a year away at most."),
      dual("Artikel, tag, dan revisi pertamanya disimpan bersama. Kalau satu gagal, semuanya batal.", "The article, its tags, and its first revision are saved together. If one fails, none is saved."),
      dual("Sebelum waktunya tiba, pembaca yang tahu alamatnya tetap mendapat 404.", "Until then, a reader who knows the address still gets a 404."),
      dual("Setiap 30 detik server mencari artikel yang jadwalnya sudah lewat.", "Every 30 seconds the server looks for articles whose time has come."),
      dual("Artikelnya terbit, lalu ikut masuk ke daftar terbaru dan RSS.", "The article goes live and joins the latest list and the RSS feed."),
    ],
    decisions: [
      {
        title: dual("Draft orang lain dijawab “tidak ditemukan”", "Someone else’s draft is answered “not found”"),
        why: dual(
          "Kalau server menjawab “dilarang”, orang jadi tahu ada tulisan yang belum terbit. Karena itu saya membalas 404, sama seperti artikel yang memang tidak pernah ada.",
          "If the server answered “forbidden”, people would learn that an unpublished piece exists. So I return a 404, the same answer as for an article that was never there.",
        ),
        code: "draftOrangLain",
      },
      {
        title: dual("Token lama dipakai lagi, semua sesi dicabut", "An old token comes back, every session is revoked"),
        why: dual(
          "Token untuk memperpanjang login hanya berlaku sekali. Kalau token yang sudah ditukar muncul lagi, mungkin ada yang menyalinnya. Server mencabut semua token perpanjangan akun itu, lalu pemiliknya login ulang.",
          "The token that renews a login works only once. If one that was already exchanged shows up again, someone may have copied it. The server revokes all of that account’s renewal tokens and the owner signs in again.",
        ),
        code: "tokenLama",
      },
      {
        title: dual("Tautan artikel tetap punya judul di WhatsApp", "Article links keep their title in WhatsApp"),
        why: dual(
          "Halaman Warta dirakit oleh JavaScript, sedangkan WhatsApp tidak menjalankannya saat membuat pratinjau. Untuk bot pratinjau, judul dan gambarnya dipasang dulu ke HTML. Kalau API lambat, bot tetap mendapat halaman biasa.",
          "Warta’s pages are built by JavaScript, and WhatsApp does not run it when it makes a preview. For preview bots the title and image go into the HTML first. If the API is slow, the bot still gets the normal page.",
        ),
        code: "pratinjauTautan",
      },
    ],
    lead: "warta-editor",
    shots: [
      { key: "warta-studio", caption: dual("Semua artikel dengan statusnya, dilihat dari akun admin", "Every article and its status, seen from an admin account") },
      { key: "warta-revisi", caption: dual("Riwayat revisi, untuk memulihkan versi lama", "Revision history, to bring back an older version") },
    ],
    count: dual(
      "Hitungan dari kodenya, Desember 2026: 54 endpoint, 14 tabel PostgreSQL, 54 test Go, dan 43 test di front end.",
      "Counted from the code, December 2026: 54 endpoints, 14 PostgreSQL tables, 54 Go tests, and 43 front-end tests.",
    ),
    open: [
      dual("Kalau dua orang mengedit artikel yang sama, simpanan terakhir yang menang. Versi sebelumnya masih bisa dipulihkan dari riwayat revisi.", "If two people edit the same article, the last save wins. The earlier version can still be restored from the revision history."),
      dual("Demo publiknya berjalan tanpa back end, jadi artikelnya tidak muncul di sana.", "The public demo runs without its back end, so no articles show up there."),
      dual("Gambar yang diunggah tapi tidak dipakai artikel mana pun belum dihapus otomatis.", "Uploaded images that no article uses are not cleaned up yet."),
    ],
  },
  {
    slug: "kuis-akademik",
    variant: "kuis",
    summary: dual(
      "Aplikasi kuis untuk sekolah atau kursus, dari kelas dan bank soal sampai buku nilai. Siswa mengerjakan di browser, server menghitung nilainya, guru membacanya di buku nilai.",
      "A quiz app for schools or courses, from classes and a question bank to the gradebook. Students answer in the browser, the server works out the score, and teachers read it in the gradebook.",
    ),
    flowTitle: dual("Dari soal terbit sampai jadi nilai", "From a published quiz to a grade"),
    flow: [
      dual("Saat kuis diterbitkan, isi soalnya disalin. Bank soal boleh diubah tanpa mengubah kuis itu.", "When a quiz is published its questions are copied, so the bank can change without changing the quiz."),
      dual("Server menentukan batas waktu dan mengirim soal tanpa kunci jawaban.", "The server sets the deadline and sends the questions without the answer key."),
      dual("Pilihan siswa masuk antrean di browser, lalu dikirim satu per satu.", "A student’s choices queue up in the browser and are sent one at a time."),
      dual("Tepat sebelum menyimpan, server memeriksa waktunya sekali lagi.", "Right before saving, the server checks the time once more."),
      dual("Pengerjaan siswa dikunci dan jawabannya dicocokkan di server. Dikirim dua kali pun nilainya dihitung sekali.", "The attempt is locked and graded on the server. Submitting twice still counts once."),
      dual("Nilai dan catatan auditnya disimpan bersama. Kalau satu gagal, keduanya batal.", "The score and its audit record are saved together. If one fails, both are cancelled."),
    ],
    decisions: [
      {
        title: dual("Simpanan dari tab lama ditolak", "A save from an outdated tab is refused"),
        why: dual(
          "Setiap jawaban membawa nomor revisi. Kalau kuis yang sama dibuka di dua tempat, simpanan yang sudah kedaluwarsa ditolak dan siswa diberi tahu. Jawaban yang sudah tersimpan tidak tertimpa diam-diam.",
          "Every answer carries a revision number. If the same quiz is open in two places, a stale save is refused and the student is told. The answer already saved is never silently overwritten.",
        ),
        shot: "kuis-konflik",
      },
      {
        title: dual("Server yang menutup kuis saat waktunya habis", "The server closes a quiz when time runs out"),
        why: dual(
          "Kalau siswa menutup browser, kuisnya tidak menggantung. Server memeriksa setiap menit, lalu menilai jawaban terakhir yang sempat tersimpan. Kalau ada jawaban yang gagal terkirim, browser mengirimnya ulang dulu, lalu mengirim pilihan terbaru.",
          "If a student closes the browser, the quiz is not left hanging. The server checks every minute and grades the last answers that were saved. If an answer fails to send, the browser sends it again first, then sends the newest choice.",
        ),
      },
      {
        title: dual("Koreksi nilai menyimpan angka yang lama", "A corrected grade keeps the old one"),
        why: dual(
          "Mengubah nilai wajib disertai alasan. Nilai lama, nilai baru, alasan, dan siapa yang mengubah tersimpan di riwayat. Di akuntansi juga begitu: catatan lama tetap ada, koreksinya ditulis sebagai catatan baru.",
          "Changing a grade requires a reason. The old grade, the new one, the reason, and who changed it stay in the history. Accounting works the same way: the old entry stays and the correction is written as a new one.",
        ),
        shot: "kuis-nilai",
      },
    ],
    lead: "kuis",
    shots: [],
    count: dual(
      "Hitungan dari kodenya, Desember 2026: 88 endpoint, 31 tabel, dan 83 test Go.",
      "Counted from the code, December 2026: 88 endpoints, 31 tables, and 83 Go tests.",
    ),
    open: [
      dual("Proyek ini masih saya kerjakan dan belum dipakai sekolah mana pun. Repositorinya privat.", "I am still building this and no school uses it yet. The repository is private."),
      dual("Yang bisa dinilai baru soal pilihan: satu jawaban, banyak jawaban, dan benar atau salah. Esai belum ada.", "Only choice questions are graded so far: single, multiple, and true or false. Essays are not built yet."),
      dual("Test front end-nya baru menjaga antrean simpan otomatis.", "The front-end tests only cover the autosave queue so far."),
    ],
  },
  {
    slug: "tiketkilat",
    variant: "tiketkilat",
    summary: dual(
      "Pesan tiket pesawat dari awal sampai akhir. Penumpang mencari jadwal, mengunggah KTP, membayar lewat Midtrans, memilih kursi, lalu mengunduh e-ticket.",
      "Booking a flight from start to finish. Passengers search, upload an ID card, pay through Midtrans, choose a seat, then download an e-ticket.",
    ),
    flowTitle: dual("Dari isi data sampai e-ticket", "From the form to the e-ticket"),
    flow: [
      dual("Penumpang mengisi data dan mengunggah KTP, paling besar 2 MB.", "The passenger fills in the form and uploads an ID card, 2 MB at most."),
      dual("Booking disimpan dengan batas bayar 15 menit.", "The booking is saved with 15 minutes to pay."),
      dual("Server membuat transaksi Midtrans dan menyimpan tokennya.", "The server creates a Midtrans transaction and keeps its token."),
      dual("Kabar pembayaran masuk. Tanda tangannya dicek, lalu statusnya ditanyakan ulang ke Midtrans.", "The payment message arrives. Its signature is checked, then Midtrans is asked for the status again."),
      dual("Nomor pesanan, nominal, dan mata uangnya dicocokkan sebelum booking ditandai lunas.", "Order number, amount, and currency are matched before the booking counts as paid."),
      dual("Penumpang memilih kursi dan mengunduh e-ticket PDF dengan kode QR.", "The passenger picks a seat and downloads a PDF e-ticket with a QR code."),
    ],
    decisions: [
      {
        title: dual("Batas waktu tidak bisa membatalkan tiket yang lunas", "The timer cannot cancel a paid ticket"),
        why: dual(
          "Pembayaran bisa masuk tepat saat waktunya habis. Jadi perintah pembatalannya sendiri mengecek sekali lagi bahwa booking itu memang belum dibayar.",
          "A payment can arrive just as time runs out. So the cancelling statement itself checks once more that the booking is still unpaid.",
        ),
        code: "batasWaktu",
      },
      {
        title: dual("Halaman bayar dibuka lagi, tagihannya tetap satu", "Reopen the payment page, still one bill"),
        why: dual(
          "Penumpang bisa menutup halaman bayar, lalu kembali dari tab atau ponsel lain. Server memakai transaksi yang sudah ada, jadi tidak muncul tagihan kedua.",
          "A passenger may close the payment page and come back from another tab or phone. The server uses the existing transaction, so no second bill appears.",
        ),
        code: "transaksiSama",
      },
      {
        title: dual("Sesi habis diperbarui sekali saja", "An expired session is renewed only once"),
        why: dual(
          "Satu halaman bisa mengirim beberapa request sekaligus. Kalau sesinya habis, semuanya menunggu satu pembaruan yang sama, karena token lama tidak berlaku lagi setelah dipakai.",
          "One page can send several requests at once. If the session has expired they all wait for the same renewal, because the old token stops working once it is used.",
        ),
        code: "sesiSekali",
      },
    ],
    lead: "tiketkilat-bayar",
    shots: [
      { key: "tiketkilat-data", caption: dual("Data penumpang dan unggah KTP", "Passenger details and the ID upload") },
      { key: "tiketkilat-admin", caption: dual("Jadwal penerbangan di panel admin", "The flight schedule in the admin panel") },
    ],
    count: dual(
      "Hitungan dari kodenya, Desember 2026: 37 endpoint, 79 test di back end, dan 76 test di front end.",
      "Counted from the code, December 2026: 37 endpoints, 79 back-end tests, and 76 front-end tests.",
    ),
    open: [
      dual("Skema databasenya masih diatur otomatis oleh Hibernate, belum lewat migrasi.", "The database schema is still managed by Hibernate, not by migrations."),
      dual("Pemilihan kursi belum mengunci barisnya. Yang mencegah dua penumpang di satu kursi adalah batasan unik di database.", "Choosing a seat does not lock its row yet. A unique constraint in the database is what keeps two passengers off one seat."),
      dual("Berkas KTP masih disimpan di folder server. Untuk dipakai sungguhan, tempatnya harus di penyimpanan privat.", "ID card files still sit in a folder on the server. Real use would need private storage."),
    ],
  },
  {
    slug: "roomly",
    variant: "roomly",
    summary: dual(
      "Reservasi hotel yang dipecah menjadi sembilan layanan di balik satu gateway. Tamu mencari kamar, memesan, dan membayar; staf hotel mengurus check-in, kebersihan kamar, dan invoice.",
      "Hotel reservations split into nine services behind one gateway. Guests search, book, and pay; hotel staff handle check-in, room cleaning, and invoices.",
    ),
    flowTitle: dual("Dari pembayaran sampai invoice di email", "From a payment to an invoice in the inbox"),
    flow: [
      dual("Midtrans mengirim kabar pembayaran. Tanda tangannya dicek dulu.", "Midtrans reports a payment. Its signature is checked first."),
      dual("Data pembayarannya dikunci. Kabar yang sama untuk kedua kalinya diabaikan.", "The payment row is locked. The same message a second time is ignored."),
      dual("Setelah pembayaran tersimpan, sebuah pesan dikirim ke RabbitMQ.", "Once the payment is saved, a message goes to RabbitMQ."),
      dual("Layanan booking lalu dikabari, dan status booking menjadi terkonfirmasi.", "The booking service is told next, and the booking is confirmed."),
      dual("Layanan invoice membuat satu invoice untuk satu booking.", "The invoice service makes one invoice per booking."),
      dual("Tamu menerima email dengan lampiran invoice PDF.", "The guest receives an email with the PDF invoice attached."),
    ],
    decisions: [
      {
        title: dual("Kamar terakhir tidak bisa dipesan dua orang", "Two people cannot book the last room"),
        why: dual(
          "Saat kamar dipesan, stok untuk tanggal itu dikunci dulu di database. Pemesan kedua menunggu gilirannya, lalu ditolak kalau kamarnya sudah habis.",
          "When a room is booked, its stock for those dates is locked in the database first. A second guest waits their turn, then is refused if no room is left.",
        ),
        code: "kunciKamar",
      },
      {
        title: dual("Aturan refund disalin saat tamu memesan", "Refund rules are copied when the guest books"),
        why: dual(
          "Hotel boleh mengubah aturan pembatalannya kapan saja. Booking yang sudah ada tetap memakai aturan yang berlaku saat tamu memesan.",
          "A hotel may change its cancellation rules at any time. Existing bookings keep the rules that applied when the guest booked.",
        ),
        code: "aturanRefund",
      },
      {
        title: dual("Harga Rp 0 karena terlalu banyak request", "Rp 0 prices, because of too many requests"),
        why: dual(
          "Dulu satu halaman mengirim sekitar 30 request, satu per hotel. Dimuat ulang beberapa kali saja sudah kena batas, dan harganya tampil Rp 0. Sekarang kamar diambil 200 sekaligus, lalu dikelompokkan di browser.",
          "One page used to send about 30 requests, one per hotel. A few reloads were enough to hit the rate limit, and prices showed as Rp 0. Now rooms come 200 at a time and are grouped in the browser.",
        ),
        code: "kamarSekaligus",
      },
    ],
    lead: "roomly-kamar",
    shots: [
      { key: "roomly-pesan", caption: dual("Langkah pemesanan dengan rincian harganya", "The booking step with its price breakdown") },
      { key: "roomly-staf", caption: dual("Layar kerja staf hotel", "The screen hotel staff work in") },
    ],
    count: dual(
      "Hitungan dari kodenya, Desember 2026: 9 layanan, 160 endpoint, 26 jenis pesan antar layanan, dan 37 migrasi database.",
      "Counted from the code, December 2026: 9 services, 160 endpoints, 26 kinds of messages between services, and 37 database migrations.",
    ),
    open: [
      dual("Test di back end baru menjaga hitungan refund. Kunci kamar dan alur invoice belum punya test.", "Back-end tests only cover the refund calculation so far. The room lock and the invoice flow have none yet."),
      dual("Kalau RabbitMQ atau layanan booking mati tepat setelah pembayaran tersimpan, kegagalannya hanya tercatat di log dan belum diulang otomatis.", "If RabbitMQ or the booking service is down right after a payment is saved, the failure is only logged and not retried automatically yet."),
      dual("Pajak, biaya layanan, dan diskon belum dihitung.", "Tax, service fee, and discounts are not calculated yet."),
    ],
  },
  {
    slug: "glowmarket",
    variant: "glowmarket",
    summary: dual(
      "Toko perhiasan emas online. Pembeli memilih barang dan membayar lewat Xendit, pemilik toko mengurus pesanan dan membaca pembukuannya di panel admin.",
      "An online gold jewellery store. Shoppers pick items and pay through Xendit, while the owner handles orders and reads the books in an admin panel.",
    ),
    flowTitle: dual("Dari keranjang sampai masuk pembukuan", "From the cart to the books"),
    flow: [
      dual("Server menghitung ulang harga, ongkir, dan diskon dari isi keranjang.", "The server works out price, shipping, and discount again from the cart."),
      dual("Invoice dibuat di Xendit, pesanan disimpan, dan stoknya langsung dikurangi.", "An invoice is created at Xendit, the order is saved, and its stock goes down right away."),
      dual("Xendit mengirim kabar pembayaran. Token rahasianya dicek dulu.", "Xendit reports the payment. Its secret token is checked first."),
      dual("Pesanan pindah ke DIKEMAS. Kabar kedua yang datang sesudahnya diabaikan.", "The order moves to DIKEMAS (packing). A second message that comes later is ignored."),
      dual("Jurnal penjualannya dicatat bersamaan. Kalau jurnalnya gagal, status pesanan ikut batal.", "The sales journal is recorded with it. If the journal fails, the status change is cancelled too."),
      dual("Pemilik toko membuka laba rugi, dan angkanya sudah ikut berubah.", "The owner opens the profit and loss report, and the figures have already moved."),
    ],
    decisions: [
      {
        title: dual("Jurnal yang salah dibalik, tidak dihapus", "A wrong journal is reversed, never deleted"),
        why: dual(
          "Kalau transaksi dibatalkan, saya mencatat jurnal baru dengan debit dan kredit ditukar. Catatan lamanya tetap ada, jadi riwayatnya masih bisa dibaca. Aturan ini langsung dari kuliah akuntansi.",
          "When a transaction is cancelled, I record a new journal with debit and credit swapped. The old entry stays, so the history can still be read. This rule comes straight from my accounting degree.",
        ),
        code: "jurnalBalik",
      },
      {
        title: dual("Invoice yang lewat waktu ditanyakan dulu ke Xendit", "Overdue invoices are checked with Xendit first"),
        why: dual(
          "Kabar pembayaran bisa saja tidak sampai. Jadi setiap 10 menit server bertanya ulang ke Xendit sebelum pesanan dibatalkan dan stoknya dikembalikan. Kalau Xendit tidak menjawab, statusnya tidak ditebak.",
          "A payment message may never arrive. So every 10 minutes the server asks Xendit again before an order is cancelled and its stock returned. If Xendit does not answer, the status is not guessed.",
        ),
        code: "invoiceLewat",
      },
      {
        title: dual("Total belanja dari browser tidak dipakai", "The browser’s total is not used"),
        why: dual(
          "Angka yang dikirim browser bisa diubah siapa saja. Server menghitung sendiri totalnya dan memakai hasil itu untuk invoice. Kalau berbeda, selisihnya dicatat di log.",
          "Numbers sent by a browser can be changed by anyone. The server works out the total itself and uses that for the invoice. If the two differ, it is written to the log.",
        ),
        code: "totalServer",
      },
    ],
    lead: "glowmarket-jurnal",
    shots: [
      { key: "glowmarket-laba", caption: dual("Laba rugi, dihitung dari jurnal yang sama", "Profit and loss, worked out from the same journals") },
      { key: "glowmarket-pesanan", caption: dual("Daftar pesanan di panel admin", "The order list in the admin panel") },
    ],
    count: dual(
      "Hitungan dari kodenya, Desember 2026: 144 endpoint, 24 migrasi database, dan 80 test di back end.",
      "Counted from the code, December 2026: 144 endpoints, 24 database migrations, and 80 back-end tests.",
    ),
    open: [
      dual("Data stok dan pembayaran belum dikunci saat diubah. Dua pembeli di detik yang sama masih bisa berebut barang terakhir, dan dua pengecekan bersamaan masih bisa mencatat satu penjualan dua kali.", "Stock and payment rows are not locked while they change. Two shoppers in the same second can still race for the last item, and two checks at once could still record one sale twice."),
      dual("Refund sudah tercatat di jurnal, tapi uangnya masih dikirim manual.", "Refunds are recorded in the books, but the money is still sent by hand."),
      dual("Front end-nya belum punya test otomatis.", "The front end has no automated tests yet."),
    ],
  },
];

export const findCase = (slug: string) => cases.find((item) => item.slug === slug);

export function casePath(variant: string) {
  const story = cases.find((item) => item.variant === variant);
  return story ? `/proyek/${story.slug}` : null;
}
