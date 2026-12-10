# SeaLog — Blockchain DApp

SeaLog adalah aplikasi **Decentralized Application (DApp)** untuk mengelola logbook aktivitas kapal nelayan menggunakan smart contract pada jaringan **Ethereum Sepolia Testnet**. Aplikasi ini menyediakan pencatatan identitas kapal, pengelolaan akses kapten, aktivitas pelayaran, hasil tangkapan, serta verifikasi IPFS CID.

Repository: **`Sealog-Blockchain-DApp`**

## Fitur

- Menghubungkan wallet menggunakan MetaMask.
- Memuat smart contract SeaLog pada Ethereum Sepolia.
- Menampilkan jumlah kapal, pelayaran, dan hasil tangkapan yang tercatat di blockchain.
- Mendaftarkan kapal beserta nomor registrasi, jenis, dan kapasitas.
- Memberikan atau mencabut hak akses kapten.
- Memulai dan menyelesaikan pelayaran.
- Mencatat hasil tangkapan, termasuk jenis ikan, berat, lokasi, dan IPFS CID.
- Membaca detail kapal berdasarkan ID.
- Memverifikasi kesesuaian CID dengan data yang tersimpan pada smart contract.
- Menampilkan log aktivitas dan transaksi pada antarmuka.

## Teknologi

| Bagian | Teknologi |
|---|---|
| Smart contract | Solidity `^0.8.20` |
| Blockchain | Ethereum Sepolia Testnet |
| Wallet | MetaMask |
| Frontend | HTML, CSS, JavaScript |
| Integrasi blockchain | ethers.js `6.14.0` |
| Penyimpanan berkas | IPFS (CID dicatat pada smart contract) |
| Smart contract IDE | Remix IDE |

## Struktur Repository

```text
Sealog-Blockchain-DApp/
├── contracts/
│   └── SeaLog.sol
├── docs/
│   └── SCREENSHOT/
│       ├── Compile berhasil tanpa error.png
│       ├── Deploy berhasil di Remix VM.png
│       ├── 15_deployed_contract_sepolia.png
│       ├── Register kapal dan hasil getVessel.png
│       ├── Assign captain dan hasil isCaptain = true.png
│       ├── Start voyage dan hasil getVoyage.png
│       ├── Add catch record dan hasil getCatchRecord.png
│       ├── Complete voyage dan status selesai.png
│       ├── Verifikasi CID benar (true).png
│       ├── Verifikasi CID salah (false).png
│       └── ... dokumentasi pengujian lainnya
└── frontend/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   └── js/
│        └── app.js
│
├── README.md
```

## Jaringan dan Smart Contract

Frontend dikonfigurasi untuk jaringan Ethereum Sepolia.

| Konfigurasi | Nilai |
|---|---|
| Network | Ethereum Sepolia Testnet |
| Chain ID | `11155111` |
| Chain ID (Hex) | `0xaa36a7` |
| Contract Address | `0x9D3cF4f4edF4895A44397857AFfFee8aF9764A5b` |
| Block Explorer | [Lihat kontrak di Sepolia Etherscan](https://sepolia.etherscan.io/address/0x9D3cF4f4edF4895A44397857AFfFee8aF9764A5b) |

Alamat kontrak di atas mengikuti konfigurasi default pada `frontend/js/app.js`. Jika smart contract di-deploy ulang, perbarui `CONTRACT_ADDRESS_DEFAULT` pada file tersebut atau masukkan alamat kontrak yang baru melalui kolom **Contract Address** di aplikasi.

## Persyaratan

Sebelum menjalankan aplikasi, siapkan:

1. Browser yang mendukung ekstensi MetaMask.
2. MetaMask yang sudah dibuat dan dikonfigurasi.
3. Akun MetaMask dengan saldo Sepolia ETH untuk membayar gas transaksi.
4. Koneksi internet untuk mengakses ethers.js dari CDN dan jaringan Sepolia.
5. Python 3 (untuk menjalankan server frontend lokal), atau server web lokal lain.

> **Catatan:** Gunakan Sepolia ETH testnet, bukan ETH pada jaringan Ethereum Mainnet. Jangan pernah membagikan seed phrase atau private key.

## Menjalankan Aplikasi

### 1. Clone repository

```bash
git clone https://github.com/USERNAME/Sealog-Blockchain-DApp.git
cd Sealog-Blockchain-DApp
```

Ganti `USERNAME` dengan username akun GitHub pemilik repository.

### 2. Jalankan frontend

Masuk ke direktori frontend:

```bash
cd frontend
```

Jalankan server lokal menggunakan Python:

```bash
python -m http.server 5500
```

Buka alamat berikut pada browser:

```text
http://localhost:5500
```

Alternatifnya, gunakan ekstensi Live Server pada Visual Studio Code. Disarankan menjalankan melalui server lokal, bukan membuka `index.html` langsung sebagai file.

### 3. Hubungkan MetaMask

1. Pastikan ekstensi MetaMask aktif di browser.
2. Pilih jaringan **Sepolia** pada MetaMask.
3. Buka aplikasi SeaLog.
4. Klik **Hubungkan Wallet** dan setujui permintaan koneksi.
5. Pastikan alamat wallet yang tampil adalah akun yang ingin digunakan.
6. Periksa alamat smart contract, lalu klik **Muat kontrak** jika kontrak belum termuat otomatis.

Aplikasi akan meminta pergantian jaringan apabila wallet tidak sedang menggunakan Sepolia.

## Alur Penggunaan

1. **Daftarkan kapal** — masukkan nama kapal, nomor registrasi, jenis kapal, dan kapasitas dalam kilogram.
2. **Atur akses kapten** — pemilik kapal dapat memberikan atau mencabut akses wallet kapten.
3. **Mulai pelayaran** — masukkan ID kapal, lokasi keberangkatan, dan tujuan.
4. **Catat hasil tangkapan** — masukkan ID pelayaran, jenis ikan, berat dalam gram, lokasi, dan IPFS CID.
5. **Selesaikan pelayaran** — masukkan ID pelayaran untuk mengubah status menjadi selesai.
6. **Baca data kapal** — masukkan ID kapal untuk melihat data yang tersimpan pada kontrak.
7. **Verifikasi CID** — masukkan ID tangkapan dan CID yang ingin diperiksa. Aplikasi menampilkan apakah CID tersebut cocok dengan data pada blockchain.

Setiap transaksi membutuhkan persetujuan wallet dan biaya gas Sepolia. Tunggu sampai transaksi berhasil dikonfirmasi sebelum melanjutkan ke langkah berikutnya.

## Smart Contract

Smart contract utama berada di `contracts/SeaLog.sol`. Fungsionalitas yang tersedia meliputi:

| Fungsi | Keterangan |
|---|---|
| `registerVessel()` | Mendaftarkan kapal |
| `assignCaptain()` | Memberikan akses kepada kapten |
| `revokeCaptain()` | Mencabut akses kapten |
| `startVoyage()` | Membuat catatan pelayaran |
| `addCatchRecord()` | Menyimpan catatan hasil tangkapan |
| `completeVoyage()` | Menyelesaikan pelayaran |
| `deactivateVessel()` | Menonaktifkan kapal |
| `getVessel()` | Membaca detail kapal |
| `getVoyage()` | Membaca detail pelayaran |
| `getCatchRecord()` | Membaca detail hasil tangkapan |
| `verifyCatchRecord()` | Memeriksa kecocokan IPFS CID |
| `getOwnerVessels()` | Mendapatkan daftar ID kapal milik alamat tertentu |
| `getVesselVoyages()` | Mendapatkan daftar ID pelayaran suatu kapal |
| `getVoyageCatches()` | Mendapatkan daftar ID tangkapan suatu pelayaran |

### Aturan akses utama

- Pemilik kapal dapat mengatur akses kapten.
- Hanya pemilik kapal atau kapten yang telah diberi akses yang dapat memulai pelayaran dan mencatat hasil tangkapan untuk kapal tersebut.
- Hasil tangkapan hanya dapat ditambahkan selama pelayaran masih aktif.
- Pelayaran hanya dapat diselesaikan oleh pemilik kapal atau kapten yang berwenang.
- Kapal tidak dapat dinonaktifkan ketika masih memiliki pelayaran aktif.
- Nomor registrasi kapal harus unik.

## Kompilasi dan Deployment melalui Remix IDE

Jika ingin memeriksa atau melakukan deployment smart contract:

1. Buka [Remix IDE](https://remix.ethereum.org/).
2. Buka atau unggah file `contracts/SeaLog.sol`.
3. Pilih compiler Solidity versi `0.8.20` atau versi kompatibel dengan pragma `^0.8.20`.
4. Klik **Compile SeaLog.sol**.
5. Untuk pengujian awal, pilih Remix VM pada bagian Deploy & Run Transactions.
6. Untuk deployment ke Sepolia, hubungkan MetaMask melalui **Injected Provider** dan pastikan jaringan yang dipilih adalah Sepolia.
7. Setelah deployment berhasil, salin alamat kontrak dan perbarui konfigurasi frontend.

**Penting:** Deployment baru menghasilkan alamat kontrak baru. Data pada kontrak lama tidak otomatis berpindah ke kontrak baru.

## Dokumentasi dan Screenshot

Dokumentasi proses kompilasi, deployment, penggunaan fungsi kontrak, dan pengujian tersedia pada direktori [`docs/SCREENSHOT/`](docs/SCREENSHOT/).

## Batasan dan Keamanan

- SeaLog merupakan prototipe/ proyek akademik dan smart contract belum dinyatakan telah melalui audit keamanan independen.
- Fungsi verifikasi CID hanya membandingkan CID yang diberikan dengan CID yang tersimpan pada smart contract. Fungsi tersebut tidak memvalidasi kebenaran isi file atau membuktikan bahwa aktivitas benar-benar terjadi di lapangan.
- CID dicatat pada blockchain, sedangkan file foto atau dokumen perlu tersedia melalui layanan IPFS atau penyimpanan off-chain.
- Frontend menggunakan ethers.js dari CDN sehingga memerlukan koneksi internet.
- Jangan menyimpan seed phrase, private key, atau API secret layanan IPFS di dalam source code frontend maupun repository publik.
- Gunakan wallet dan aset testnet untuk pengujian.

## Lisensi

Belum ada file lisensi yang disertakan dalam repository ini. Tambahkan file `LICENSE` apabila proyek akan dipublikasikan dengan ketentuan lisensi tertentu.
