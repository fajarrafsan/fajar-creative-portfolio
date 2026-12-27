import glowmarketBaris from "@/app/covers/glowmarket-baris.webp";
import glowmarketBarisSm from "@/app/covers/glowmarket-baris-sm.webp";
import glowmarketJurnal from "@/app/covers/glowmarket-jurnal.webp";
import glowmarketJurnalPhone from "@/app/covers/glowmarket-jurnal-phone.webp";
import glowmarketJurnalSm from "@/app/covers/glowmarket-jurnal-sm.webp";
import glowmarketLaba from "@/app/covers/glowmarket-laba.webp";
import glowmarketLabaSm from "@/app/covers/glowmarket-laba-sm.webp";
import glowmarketPesanan from "@/app/covers/glowmarket-pesanan.webp";
import glowmarketPesananSm from "@/app/covers/glowmarket-pesanan-sm.webp";
import kuis from "@/app/covers/kuis-kerjakan.webp";
import kuisPhone from "@/app/covers/kuis-kerjakan-phone.webp";
import kuisSm from "@/app/covers/kuis-kerjakan-sm.webp";
import kuisKonflik from "@/app/covers/kuis-konflik.webp";
import kuisKonflikSm from "@/app/covers/kuis-konflik-sm.webp";
import kuisNilai from "@/app/covers/kuis-nilai.webp";
import kuisNilaiSm from "@/app/covers/kuis-nilai-sm.webp";
import roomlyKamar from "@/app/covers/roomly-kamar.webp";
import roomlyKamarSm from "@/app/covers/roomly-kamar-sm.webp";
import roomlyPesan from "@/app/covers/roomly-pesan.webp";
import roomlyPesanPhone from "@/app/covers/roomly-pesan-phone.webp";
import roomlyPesanSm from "@/app/covers/roomly-pesan-sm.webp";
import roomlyStaf from "@/app/covers/roomly-staf.webp";
import roomlyStafSm from "@/app/covers/roomly-staf-sm.webp";
import tiketkilatAdmin from "@/app/covers/tiketkilat-admin.webp";
import tiketkilatAdminSm from "@/app/covers/tiketkilat-admin-sm.webp";
import tiketkilatBayar from "@/app/covers/tiketkilat-bayar.webp";
import tiketkilatBayarPhone from "@/app/covers/tiketkilat-bayar-phone.webp";
import tiketkilatBayarSm from "@/app/covers/tiketkilat-bayar-sm.webp";
import tiketkilatData from "@/app/covers/tiketkilat-data.webp";
import tiketkilatDataSm from "@/app/covers/tiketkilat-data-sm.webp";
import wartaArtikel from "@/app/covers/warta-artikel.webp";
import wartaArtikelPhone from "@/app/covers/warta-artikel-phone.webp";
import wartaArtikelSm from "@/app/covers/warta-artikel-sm.webp";
import wartaEditor from "@/app/covers/warta-editor.webp";
import wartaEditorSm from "@/app/covers/warta-editor-sm.webp";
import wartaRevisi from "@/app/covers/warta-revisi.webp";
import wartaRevisiSm from "@/app/covers/warta-revisi-sm.webp";
import wartaStudio from "@/app/covers/warta-studio.webp";
import wartaStudioSm from "@/app/covers/warta-studio-sm.webp";

type Asset = string | { src: string };
const src = (image: Asset) => (typeof image === "string" ? image : image.src);

export type Cover = {
  full: string;
  /** 700px copy, for thumbnails and phones. */
  small: string;
  width: number;
  height: number;
  phone?: string;
};

const cover = (full: Asset, small: Asset, phone?: Asset): Cover => ({
  full: src(full),
  small: src(small),
  width: 1600,
  height: 1000,
  phone: phone && src(phone),
});

/**
 * Real screens of the real apps, filled with sample data (see
 * `covers/README.md`). A project without one is listed in text.
 */
export const covers: Record<string, Cover> = {
  "warta-artikel": cover(wartaArtikel, wartaArtikelSm, wartaArtikelPhone),
  "warta-editor": cover(wartaEditor, wartaEditorSm),
  "warta-revisi": cover(wartaRevisi, wartaRevisiSm),
  "warta-studio": cover(wartaStudio, wartaStudioSm),
  kuis: cover(kuis, kuisSm, kuisPhone),
  "kuis-konflik": cover(kuisKonflik, kuisKonflikSm),
  "kuis-nilai": cover(kuisNilai, kuisNilaiSm),
  "tiketkilat-data": cover(tiketkilatData, tiketkilatDataSm),
  "tiketkilat-bayar": cover(tiketkilatBayar, tiketkilatBayarSm, tiketkilatBayarPhone),
  "tiketkilat-admin": cover(tiketkilatAdmin, tiketkilatAdminSm),
  "roomly-kamar": cover(roomlyKamar, roomlyKamarSm),
  "roomly-pesan": cover(roomlyPesan, roomlyPesanSm, roomlyPesanPhone),
  "roomly-staf": cover(roomlyStaf, roomlyStafSm),
  /** One sale with all its lines in view, for the slider with the code that writes them. */
  "glowmarket-baris": cover(glowmarketBaris, glowmarketBarisSm, glowmarketJurnalPhone),
  "glowmarket-jurnal": cover(glowmarketJurnal, glowmarketJurnalSm, glowmarketJurnalPhone),
  "glowmarket-laba": cover(glowmarketLaba, glowmarketLabaSm),
  "glowmarket-pesanan": cover(glowmarketPesanan, glowmarketPesananSm),
};

export const coverSrcSet = (item: Cover) => `${item.small} 700w, ${item.full} ${item.width}w`;
