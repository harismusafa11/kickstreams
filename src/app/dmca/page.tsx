import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Kebijakan DMCA",
  description:
    "Informasi kebijakan hak cipta (DMCA) dan prosedur pelaporan konten di kickTvStreams.",
};

export default function DmcaPage() {
  return (
    <div className="page-wrapper">
      <Navbar />
      <main
        className="container-editorial"
        style={{ paddingTop: 40, paddingBottom: 56, maxWidth: 820 }}
      >
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "2.4rem",
            fontWeight: 800,
            textTransform: "uppercase",
            marginBottom: 16,
          }}
        >
          Kebijakan DMCA &amp; Hak Cipta
        </h1>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 16,
            color: "var(--text-secondary)",
            fontSize: 15,
            lineHeight: 1.75,
          }}
        >
          <p>
            kickTvStreams tidak meng-hosting, menyimpan, atau mengunggah file
            video maupun aliran siaran langsung apa pun di server milik kami.
            Seluruh tayangan yang ditampilkan pada platform ini berasal dari
            tautan embed pihak ketiga yang tersedia secara publik di internet.
          </p>
          <p>
            Kami menghormati hak kekayaan intelektual seluruh pemilik hak siar.
            Jika Anda merupakan pemegang hak cipta atau perwakilan resmi dan
            menemukan tautan yang melanggar hak cipta Anda, silakan kirimkan
            pemberitahuan penghapusan melalui halaman Hubungi Kami dengan
            menyertakan URL halaman terkait dan bukti kepemilikan hak siar.
          </p>
          <p>
            Permintaan yang valid akan ditindaklanjuti dalam waktu 1x24 jam
            dengan menghapus tautan embed terkait dari indeks situs kami.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
