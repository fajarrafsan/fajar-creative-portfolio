import { caseCode } from "@/app/lib/case-code";
import { covers } from "@/app/lib/covers";
import { dual, type Dual } from "@/app/lib/dual";

export type Excerpt = {
  id: string;
  project: string;
  /** The interface a visitor sees, and its phone version when there is one. */
  screen: string;
  phone?: string;
  file: string;
  /** Permalink to the same lines at the same commit. */
  href: string;
  /** Line number of the first line below, as it is in the file. */
  start: number;
  /** First and last line of the part the caption is about. */
  key: [number, number];
  caption: Dual;
  code: string[];
};

/**
 * Copied from the public repositories without edits (indentation trimmed), so
 * the page shows the code that really runs. Replace the whole entry when the
 * file changes; the permalink pins the commit it was read from.
 */
export const excerpts: Excerpt[] = [
  {
    id: "glowmarket",
    project: "GlowMarket",
    screen: covers["glowmarket-baris"].full,
    phone: covers["glowmarket-baris"].phone,
    file: caseCode.jurnalPenjualan.file,
    href: caseCode.jurnalPenjualan.href,
    start: caseCode.jurnalPenjualan.start,
    key: [65, 66],
    caption: dual(
      "Jurnal penjualan di layar itu ditulis oleh baris-baris ini: kas di debit, pendapatan dan ongkir di kredit. Pemilik toko tidak perlu mencatat penjualannya sendiri.",
      "The sales journal on that screen is written by these lines: cash as a debit, revenue and shipping as credits. The owner does not have to enter the sale by hand.",
    ),
    code: caseCode.jurnalPenjualan.lines,
  },
  {
    id: "tiketkilat",
    project: "TiketKilat",
    screen: covers["tiketkilat-bayar"].full,
    phone: covers["tiketkilat-bayar"].phone,
    file: caseCode.transaksiSama.file,
    href: caseCode.transaksiSama.href,
    // The first lines only look the booking up.
    start: caseCode.transaksiSama.start + 5,
    key: [107, 107],
    caption: dual(
      "Kalau halaman bayar ini ditutup lalu dibuka lagi, server memakai transaksi yang sudah ada. Penumpang tetap punya satu tagihan.",
      "If this payment page is closed and opened again, the server uses the existing transaction. The passenger still has one bill.",
    ),
    code: caseCode.transaksiSama.lines.slice(5),
  },
  {
    id: "roomly",
    project: "Roomly",
    screen: covers["roomly-pesan"].full,
    phone: covers["roomly-pesan"].phone,
    file: "BookingServiceImpl.java",
    href: "https://github.com/fajarrafsan/REST-API-Hotel-Booking/blob/ad871c727dd55dee2c187e71717b13ceec26b8e4/booking-service/src/main/java/com/booking_service/booking/service/BookingServiceImpl.java#L110-L125",
    start: 110,
    key: [119, 124],
    caption: dual(
      "Kalau pesanan gagal tersimpan, kamar yang sudah ditahan otomatis dilepas lagi supaya orang lain bisa memesannya.",
      "If saving the booking fails, the room that was being held is released again so someone else can book it.",
    ),
    code: [
      "if (TransactionSynchronizationManager.isSynchronizationActive()) {",
      "    TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {",
      "        @Override",
      "        public void afterCompletion(int status) {",
      "            if (status == STATUS_ROLLED_BACK) {",
      "                log.warn(",
      "                        \"[BookingService] DB transaction rolled back. Automatically releasing room availability for booking code: {}\",",
      "                        bookingCode);",
      "                try {",
      "                    roomClient.releaseAvailability(request.getRoomId(), ReleaseAvailabilityRequest.builder()",
      "                            .checkInDate(request.getCheckInDate())",
      "                            .checkOutDate(request.getCheckOutDate())",
      "                            .quantity(1)",
      "                            .bookingCode(bookingCode)",
      "                            .build());",
      "                } catch (Exception e) {",
    ],
  },
  {
    id: "warta",
    project: "Warta",
    screen: covers["warta-artikel"].full,
    phone: covers["warta-artikel"].phone,
    file: caseCode.pratinjauTautan.file,
    href: caseCode.pratinjauTautan.href,
    start: caseCode.pratinjauTautan.start,
    key: [62, 62],
    caption: dual(
      "Saat tautan artikel ini dibagikan di WhatsApp, baris ini memasang judul dan gambarnya supaya pratinjaunya tidak kosong.",
      "When this article is shared on WhatsApp, this line puts in its title and image so the preview is not empty.",
    ),
    code: caseCode.pratinjauTautan.lines,
  },
];
