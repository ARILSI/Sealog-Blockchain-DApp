# SeaLog — Logbook Aktivitas Kapal Nelayan

SeaLog adalah prototipe Decentralized Application (DApp) untuk mencatat identitas kapal, aktivitas pelayaran, dan hasil tangkapan nelayan pada blockchain Ethereum. Proyek ini mempertahankan smart contract dan struktur dasar dari paket sebelumnya, dengan pembaruan antarmuka dan integrasi frontend.

## Isi folder

- `contracts/SeaLog.sol` — smart contract utama Solidity `^0.8.20`.
- `frontend/index.html` — halaman dashboard SeaLog.
- `frontend/css/style.css` — tampilan responsif desktop dan mobile.
- `frontend/js/app.js` — integrasi MetaMask dan smart contract menggunakan ethers.js v6.
- `docs/SCREENSHOT_CHECKLIST.md` — daftar dokumentasi screenshot.

## Konfigurasi jaringan

Frontend disiapkan untuk **Ethereum Sepolia Testnet**.

- Chain ID: `11155111` (hex: `0xaa36a7`)
- Contract address: `0x9D3cF4f4edF4895A44397857AFfFee8aF9764A5b`
- Explorer: https://sepolia.etherscan.io/address/0x45d7fD2FAFb2fF960bDF11B7A6Aee397e933983E

Alamat kontrak sudah diisi otomatis pada kolom Contract Address. Jika kontrak di-deploy ulang ke alamat berbeda, ubah nilai `CONTRACT_ADDRESS_DEFAULT` di `frontend/js/app.js` atau masukkan alamat baru pada kolom tersebut.

## Menjalankan frontend

1. Ekstrak ZIP.
2. Buka folder `SeaLog_Project` menggunakan Visual Studio Code.
3. Pastikan ekstensi MetaMask tersedia di browser.
4. Buka terminal pada folder `frontend`.
5. Jalankan server lokal:

   ```bash
   python -m http.server 5500
   ```

6. Buka `http://localhost:5500`.
7. Klik **Hubungkan Wallet** dan setujui koneksi di MetaMask.
8. Pastikan MetaMask berada pada jaringan **Sepolia**. Aplikasi akan meminta pergantian jaringan jika wallet berada di jaringan lain.
9. Periksa alamat kontrak yang sudah terisi, lalu klik **Muat kontrak** jika belum termuat otomatis.

Koneksi wallet dan pembacaan kontrak memerlukan internet karena ethers.js dimuat dari CDN. MetaMask harus menggunakan akun yang memiliki Sepolia ETH untuk mengirim transaksi.

## Fitur frontend

1. Menghubungkan MetaMask dan memuat kontrak SeaLog.
2. Menampilkan jumlah kapal, pelayaran, dan tangkapan dari blockchain.
3. Mendaftarkan kapal.
4. Memberikan dan mencabut akses kapten.
5. Memulai dan menyelesaikan pelayaran.
6. Mencatat hasil tangkapan beserta IPFS CID.
7. Membaca detail kapal berdasarkan ID.
8. Memverifikasi kecocokan CID hasil tangkapan.
9. Menampilkan log transaksi dan aktivitas pembacaan.

## Alur pengujian yang disarankan

Gunakan akun pemilik kapal untuk mendaftarkan kapal. Setelah transaksi berhasil, gunakan ID kapal yang tampil pada kontrak (biasanya `1` untuk data pertama). Berikan akses kepada alamat wallet kapten, kemudian gunakan akun kapten atau pemilik untuk memulai pelayaran. Saat pelayaran berstatus aktif, tambahkan catatan tangkapan dan selesaikan pelayaran.

Contoh data uji:

- Nama kapal: `KM Mina Jaya`
- Nomor registrasi: `KM-001`
- Jenis kapal: `Nelayan`
- Kapasitas: `5000` kg
- Lokasi keberangkatan: `Pelabuhan Tegal`
- Tujuan: `Perairan Laut Jawa`
- Jenis ikan: `Tongkol`
- Berat: `250000` gram (250 kg)
- CID uji: gunakan CID yang benar-benar tersedia dari layanan IPFS jika ingin menyimpan file sungguhan.

## Catatan penting

- Pastikan akun MetaMask yang digunakan memiliki hak akses yang sesuai. Hanya pemilik kapal yang dapat memberikan atau mencabut akses kapten.
- Fungsi pencatatan tangkapan hanya dapat dipanggil oleh pemilik kapal atau kapten yang ditugaskan, dan pelayaran harus masih aktif.
- Fungsi verifikasi CID membandingkan teks CID yang dikirim dengan CID yang tersimpan. Fungsi tersebut tidak membuktikan kebenaran isi foto atau kejadian di lapangan.
- Foto/dokumen disimpan di IPFS atau penyimpanan off-chain; jangan menaruh API secret Pinata di JavaScript frontend.
- Jangan pernah memasukkan seed phrase atau private key ke aplikasi atau membagikannya kepada siapa pun.
- Smart contract ini merupakan prototipe akademik dan belum diaudit untuk penggunaan produksi.

## Membuka smart contract di Remix IDE

1. Buka https://remix.ethereum.org/.
2. Unggah atau salin `contracts/SeaLog.sol` ke workspace Remix.
3. Pilih compiler Solidity `0.8.20` atau versi kompatibel `0.8.x`.
4. Klik **Compile SeaLog.sol**.
5. Untuk pengujian awal, gunakan Remix VM. Untuk deployment testnet, pilih Injected Provider - MetaMask dan jaringan Sepolia.
6. Jangan deploy ulang kontrak Sepolia yang sudah digunakan oleh frontend kecuali memang diperlukan. Jika deploy ulang, perbarui alamat kontrak di frontend.
