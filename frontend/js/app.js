
import { ethers } from "https://cdn.jsdelivr.net/npm/ethers@6.14.0/+esm";

// ==========================================
// KONFIGURASI SEALOG
// ==========================================

const CONTRACT_ADDRESS_DEFAULT =
  "0x9D3cF4f4edF4895A44397857AFfFee8aF9764A5b";

const SEPOLIA_CHAIN_ID = 11155111n;
const SEPOLIA_CHAIN_HEX = "0xaa36a7";

// ==========================================
// ABI SMART CONTRACT SEALOG
// ==========================================

const ABI = [
  "function contractOwner() view returns (address)",
  "function vesselCounter() view returns (uint256)",
  "function voyageCounter() view returns (uint256)",
  "function catchCounter() view returns (uint256)",
  "function isCaptain(uint256,address) view returns (bool)",
  "function activeVoyageByVessel(uint256) view returns (uint256)",

  "function registerVessel(string name,string registrationNumber,string vesselType,uint256 capacityKg) returns (uint256 vesselId)",
  "function assignCaptain(uint256 vesselId,address captain)",
  "function revokeCaptain(uint256 vesselId,address captain)",
  "function startVoyage(uint256 vesselId,string departureLocation,string destination) returns (uint256 voyageId)",
  "function addCatchRecord(uint256 voyageId,string fishType,uint256 weightGram,string location,string ipfsCID) returns (uint256 catchId)",
  "function completeVoyage(uint256 voyageId)",
  "function deactivateVessel(uint256 vesselId)",

  "function getOwnerVessels(address vesselOwner) view returns (uint256[])",
  "function getVesselVoyages(uint256 vesselId) view returns (uint256[])",
  "function getVoyageCatches(uint256 voyageId) view returns (uint256[])",

  "function getVessel(uint256 vesselId) view returns (tuple(uint256 id,string name,string registrationNumber,string vesselType,uint256 capacityKg,address vesselOwner,bool active))",
  "function getVoyage(uint256 voyageId) view returns (tuple(uint256 id,uint256 vesselId,string departureLocation,string destination,uint256 departureTime,uint256 arrivalTime,uint8 status,address captain))",
  "function getCatchRecord(uint256 catchId) view returns (tuple(uint256 id,uint256 voyageId,string fishType,uint256 weightGram,string location,uint256 timestamp,string ipfsCID,address recorder))",

  "function verifyCatchRecord(uint256 catchId,string submittedCID) view returns (bool)",

  "event VesselRegistered(uint256 indexed vesselId,address indexed vesselOwner,string name,string registrationNumber)",
  "event CaptainAssigned(uint256 indexed vesselId,address indexed captain)",
  "event CaptainRevoked(uint256 indexed vesselId,address indexed captain)",
  "event VoyageStarted(uint256 indexed voyageId,uint256 indexed vesselId,address indexed captain,uint256 departureTime)",
  "event CatchRecorded(uint256 indexed catchId,uint256 indexed voyageId,address indexed recorder,string fishType,uint256 weightGram,string ipfsCID)",
  "event VoyageCompleted(uint256 indexed voyageId,uint256 indexed vesselId,uint256 arrivalTime)",
  "event VesselDeactivated(uint256 indexed vesselId)"
];

// ==========================================
// VARIABEL GLOBAL
// ==========================================

let provider = null;
let signer = null;
let contract = null;
let toastTimer = null;

const $ = (id) => document.getElementById(id);

// ==========================================
// LOG AKTIVITAS
// ==========================================

function log(message, type = "success") {
  const wrap = $("logOutput");

  if (!wrap) return;

  const empty = wrap.querySelector(".empty-log");

  if (empty) empty.remove();

  const item = document.createElement("div");
  item.className = `log-item ${type === "error" ? "error" : ""}`;

  const dot = document.createElement("span");
  dot.className = "log-dot";

  const body = document.createElement("div");

  const title = document.createElement("strong");
  title.textContent = message;

  const time = document.createElement("small");
  time.textContent = new Date().toLocaleString("id-ID");

  body.append(title, time);
  item.append(dot, body);

  wrap.prepend(item);
}

// ==========================================
// NOTIFIKASI
// ==========================================

function notify(message, type = "success") {
  const toast = $("toast");

  if (!toast) return;

  toast.textContent = message;
  toast.className = `toast show ${type === "error" ? "error" : ""}`;

  if (toastTimer) clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.className = "toast";
  }, 4200);
}

// ==========================================
// PENANGANAN ERROR
// ==========================================

function errorMessage(error) {
  if (error?.code === 4001) {
    return "Permintaan koneksi ditolak di MetaMask.";
  }

  if (error?.code === 4902) {
    return "Jaringan Sepolia belum tersedia di MetaMask.";
  }

  return (
    error?.shortMessage ||
    error?.reason ||
    error?.info?.error?.message ||
    error?.message ||
    String(error)
  );
}

function showError(error) {
  const message = errorMessage(error);

  if ($("connectionStatus")) {
    $("connectionStatus").textContent = message;
  }

  log(message, "error");
  notify(message, "error");

  console.error("SeaLog error:", error);
}

// ==========================================
// VALIDASI
// ==========================================

function requireContract() {
  if (!contract) {
    throw new Error(
      "Hubungkan MetaMask dan muat kontrak SeaLog terlebih dahulu."
    );
  }
}

function positiveInt(id, label) {
  const element = $(id);

  if (!element) {
    throw new Error(`Elemen ${id} tidak ditemukan pada halaman.`);
  }

  const value = element.value.trim();

  if (!/^\d+$/.test(value) || BigInt(value) <= 0n) {
    throw new Error(`${label} harus berupa angka lebih dari 0.`);
  }

  return BigInt(value);
}

function requiredText(id, label) {
  const element = $(id);

  if (!element) {
    throw new Error(`Elemen ${id} tidak ditemukan pada halaman.`);
  }

  const value = element.value.trim();

  if (!value) {
    throw new Error(`${label} wajib diisi.`);
  }

  return value;
}

// ==========================================
// MEMASTIKAN JARINGAN SEPOLIA
// ==========================================

async function ensureSepolia() {
  if (!window.ethereum) {
    throw new Error(
      "MetaMask belum terpasang atau belum aktif."
    );
  }

  // Membuat provider baru
  provider = new ethers.BrowserProvider(window.ethereum);

  let network = await provider.getNetwork();

  // Jika bukan Sepolia, minta MetaMask berpindah jaringan
  if (network.chainId !== SEPOLIA_CHAIN_ID) {
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [
          {
            chainId: SEPOLIA_CHAIN_HEX
          }
        ]
      });

    } catch (error) {
      if (error.code === 4902) {
        throw new Error(
          "Jaringan Sepolia belum ditambahkan di MetaMask. Tambahkan jaringan Sepolia lalu coba lagi."
        );
      }

      throw error;
    }

    // Buat provider kembali setelah pergantian jaringan
    provider = new ethers.BrowserProvider(window.ethereum);

    network = await provider.getNetwork();
  }

  if (network.chainId !== SEPOLIA_CHAIN_ID) {
    throw new Error(
      "Wallet belum berada di jaringan Ethereum Sepolia."
    );
  }

  // INISIALISASI SIGNER
  signer = await provider.getSigner();

  if (!signer) {
    throw new Error(
      "Gagal mengambil signer dari MetaMask. Coba hubungkan ulang wallet."
    );
  }

  return network;
}

// ==========================================
// MENGHUBUNGKAN WALLET METAMASK
// ==========================================

async function connectWallet() {
  try {
    if (!window.ethereum) {
      throw new Error(
        "MetaMask belum terpasang. Pasang ekstensi MetaMask terlebih dahulu."
      );
    }

    // Buat provider
    provider = new ethers.BrowserProvider(window.ethereum);

    // Meminta izin akses akun
    const accounts = await provider.send(
      "eth_requestAccounts",
      []
    );

    if (!accounts || accounts.length === 0) {
      throw new Error(
        "Tidak ada akun MetaMask yang dipilih."
      );
    }

    // Pastikan jaringan Sepolia dan signer tersedia
    await ensureSepolia();

    // Ambil signer terbaru
    signer = await provider.getSigner();

    // Ambil alamat wallet
    const address = await signer.getAddress();

    // Tampilkan informasi wallet
    $("walletAddress").textContent =
      `${address.slice(0, 8)}...${address.slice(-6)}`;

    $("connectionTitle").textContent =
      "Wallet berhasil terhubung";

    $("connectionStatus").textContent =
      "MetaMask aktif pada jaringan Ethereum Sepolia.";

    $("connectButton").textContent =
      "Wallet Terhubung";

    log(`Wallet terhubung: ${address}`);

    notify("Wallet MetaMask berhasil terhubung.");

    // Jika alamat kontrak tersedia, muat kontrak
    if ($("contractAddress").value.trim()) {
      await loadContract();
    }

  } catch (error) {
    showError(error);
  }
}

// ==========================================
// MEMUAT SMART CONTRACT
// ==========================================

async function loadContract() {
  try {
    if (!window.ethereum) {
      throw new Error("MetaMask belum tersedia.");
    }

    // Pastikan provider dan signer selalu terbaru
    await ensureSepolia();

    const address = $("contractAddress").value.trim();

    if (!ethers.isAddress(address)) {
      throw new Error(
        "Alamat smart contract tidak valid."
      );
    }

    // Membuat koneksi ke smart contract
    const candidate = new ethers.Contract(
      address,
      ABI,
      signer
    );

    // Memeriksa apakah kontrak dapat diakses
    await candidate.vesselCounter();

    contract = candidate;

    $("connectionTitle").textContent =
      "SeaLog terhubung ke blockchain";

    $("connectionStatus").textContent =
      `Kontrak aktif: ${address.slice(0, 10)}...${address.slice(-8)}`;

    log(`Kontrak SeaLog berhasil dimuat: ${address}`);

    notify("Kontrak SeaLog berhasil dimuat.");

    await refreshStats();

  } catch (error) {
    showError(error);
  }
}

// ==========================================
// MEMPERBARUI STATISTIK
// ==========================================

async function refreshStats() {
  if (!contract) return;

  const [vessels, voyages, catches] = await Promise.all([
    contract.vesselCounter(),
    contract.voyageCounter(),
    contract.catchCounter()
  ]);

  $("vesselCounter").textContent = vessels.toString();
  $("voyageCounter").textContent = voyages.toString();
  $("catchCounter").textContent = catches.toString();
}

// ==========================================
// MENGIRIM TRANSAKSI BLOCKCHAIN
// ==========================================

async function sendTransaction(
  label,
  createTransaction,
  after = async () => {}
) {
  try {
    requireContract();

    // Pastikan jaringan dan signer benar
    await ensureSepolia();

    // Perbarui koneksi kontrak
    contract = contract.connect(signer);

    notify(
      "Menunggu konfirmasi transaksi di MetaMask..."
    );

    const tx = await createTransaction();

    log(
      `${label} — transaksi dikirim: ${tx.hash}`,
      "info"
    );

    $("connectionStatus").textContent =
      "Transaksi dikirim. Menunggu konfirmasi blockchain...";

    const receipt = await tx.wait();

    if (!receipt || receipt.status !== 1) {
      throw new Error(
        "Transaksi gagal dikonfirmasi oleh blockchain."
      );
    }

    log(
      `${label} berhasil dikonfirmasi. Hash: ${receipt.hash}`
    );

    notify(
      `${label} berhasil disimpan di blockchain.`
    );

    $("connectionStatus").textContent =
      "Transaksi berhasil dikonfirmasi di Sepolia.";

    await after();

    await refreshStats();

  } catch (error) {
    showError(error);
  }
}

// ==========================================
// EVENT TOMBOL KONEKSI
// ==========================================

$("connectButton").addEventListener(
  "click",
  connectWallet
);

$("loadContractButton").addEventListener(
  "click",
  loadContract
);

// ==========================================
// PENDAFTARAN KAPAL
// ==========================================

$("vesselForm").addEventListener(
  "submit",
  async (event) => {
    event.preventDefault();

    try {
      const name = requiredText(
        "vesselName",
        "Nama kapal"
      );

      const reg = requiredText(
        "registrationNumber",
        "Nomor registrasi"
      );

      const type = requiredText(
        "vesselType",
        "Jenis kapal"
      );

      const capacity = positiveInt(
        "capacityKg",
        "Kapasitas"
      );

      await sendTransaction(
        "Pendaftaran kapal",
        () => contract.registerVessel(
          name,
          reg,
          type,
          capacity
        ),
        async () => $("vesselForm").reset()
      );

    } catch (error) {
      showError(error);
    }
  }
);

// ==========================================
// MEMBERIKAN AKSES KAPTEN
// ==========================================

$("assignButton").addEventListener(
  "click",
  async () => {
    try {
      const id = positiveInt(
        "assignVesselId",
        "ID kapal"
      );

      const captain = requiredText(
        "captainAddress",
        "Alamat wallet kapten"
      );

      if (!ethers.isAddress(captain)) {
        throw new Error(
          "Alamat wallet kapten tidak valid."
        );
      }

      await sendTransaction(
        "Pemberian akses kapten",
        () => contract.assignCaptain(id, captain)
      );

    } catch (error) {
      showError(error);
    }
  }
);

// ==========================================
// MENCABUT AKSES KAPTEN
// ==========================================

$("revokeButton").addEventListener(
  "click",
  async () => {
    try {
      const id = positiveInt(
        "assignVesselId",
        "ID kapal"
      );

      const captain = requiredText(
        "captainAddress",
        "Alamat wallet kapten"
      );

      if (!ethers.isAddress(captain)) {
        throw new Error(
          "Alamat wallet kapten tidak valid."
        );
      }

      await sendTransaction(
        "Pencabutan akses kapten",
        () => contract.revokeCaptain(id, captain)
      );

    } catch (error) {
      showError(error);
    }
  }
);

// ==========================================
// MEMULAI PELAYARAN
// ==========================================

$("startVoyageButton").addEventListener(
  "click",
  async () => {
    try {
      const id = positiveInt(
        "startVesselId",
        "ID kapal"
      );

      const departure = requiredText(
        "departureLocation",
        "Lokasi keberangkatan"
      );

      const destination = requiredText(
        "destination",
        "Tujuan"
      );

      await sendTransaction(
        "Pembuatan pelayaran",
        () => contract.startVoyage(
          id,
          departure,
          destination
        )
      );

    } catch (error) {
      showError(error);
    }
  }
);

// ==========================================
// MENCATAT HASIL TANGKAPAN
// ==========================================

$("catchForm").addEventListener(
  "submit",
  async (event) => {
    event.preventDefault();

    try {
      const voyageId = positiveInt(
        "catchVoyageId",
        "ID pelayaran"
      );

      const fish = requiredText(
        "fishType",
        "Jenis ikan"
      );

      const weight = positiveInt(
        "weightGram",
        "Berat tangkapan"
      );

      const location = requiredText(
        "catchLocation",
        "Lokasi tangkapan"
      );

      const cid = requiredText(
        "ipfsCID",
        "IPFS CID"
      );

      await sendTransaction(
        "Pencatatan hasil tangkapan",
        () => contract.addCatchRecord(
          voyageId,
          fish,
          weight,
          location,
          cid
        ),
        async () => $("catchForm").reset()
      );

    } catch (error) {
      showError(error);
    }
  }
);

// ==========================================
// MENYELESAIKAN PELAYARAN
// ==========================================

$("completeVoyageButton").addEventListener(
  "click",
  async () => {
    try {
      const id = positiveInt(
        "completeVoyageId",
        "ID pelayaran"
      );

      await sendTransaction(
        "Penyelesaian pelayaran",
        () => contract.completeVoyage(id)
      );

    } catch (error) {
      showError(error);
    }
  }
);

// ==========================================
// MEMBACA DATA KAPAL
// ==========================================

$("readVesselButton").addEventListener(
  "click",
  async () => {
    try {
      requireContract();

      const id = positiveInt(
        "readVesselId",
        "ID kapal"
      );

      const v = await contract.getVessel(id);

      const data =
        `ID Kapal          : ${v.id}\n` +
        `Nama Kapal        : ${v.name}\n` +
        `Nomor Registrasi  : ${v.registrationNumber}\n` +
        `Jenis Kapal       : ${v.vesselType}\n` +
        `Kapasitas         : ${v.capacityKg} kg\n` +
        `Pemilik           : ${v.vesselOwner}\n` +
        `Status Aktif      : ${v.active ? "Aktif" : "Tidak aktif"}`;

      $("vesselOutput").textContent = data;

      log(`Data kapal ID ${id} berhasil dibaca.`);

      notify("Data kapal berhasil ditemukan.");

    } catch (error) {
      showError(error);
    }
  }
);

// ==========================================
// VERIFIKASI CID
// ==========================================

$("verifyButton").addEventListener(
  "click",
  async () => {
    try {
      requireContract();

      const id = positiveInt(
        "verifyCatchId",
        "ID tangkapan"
      );

      const cid = requiredText(
        "verifyCID",
        "CID yang diperiksa"
      );

      const valid = await contract.verifyCatchRecord(
        id,
        cid
      );

      const result = $("verifyResult");

      result.className =
        `verify-result ${valid ? "success" : "error"}`;

      result.textContent = valid
        ? "✓ CID cocok dengan catatan yang tersimpan di blockchain."
        : "✕ CID tidak cocok atau ID tangkapan tidak ditemukan.";

      log(
        `Verifikasi CID untuk tangkapan ${id}: ${valid ? "COCOK" : "TIDAK COCOK"}.`,
        valid ? "success" : "error"
      );

    } catch (error) {
      showError(error);
    }
  }
);

// ==========================================
// MEMBERSIHKAN LOG
// ==========================================

$("clearLogButton").addEventListener(
  "click",
  () => {
    $("logOutput").innerHTML =
      '<div class="empty-log"><span>⌁</span>Log aktivitas dibersihkan.</div>';
  }
);

// ==========================================
// EVENT METAMASK
// ==========================================

// Jika akun berubah, muat ulang halaman
if (window.ethereum?.on) {
  window.ethereum.on(
    "accountsChanged",
    () => {
      window.location.reload();
    }
  );

  // Jika jaringan berubah, muat ulang halaman
  window.ethereum.on(
    "chainChanged",
    () => {
      window.location.reload();
    }
  );
}

// ==========================================
// ALAMAT KONTRAK DEFAULT
// ==========================================

$("contractAddress").value =
  CONTRACT_ADDRESS_DEFAULT;
