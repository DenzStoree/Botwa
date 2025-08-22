const ping = require('./ping');
const menu = require('./menu');
const owner = require('./owner');
const sms = require('./sms');
const orderNokos = require('./orderNokos');
const orderSuntik = require('./suntikSosmed');
const statusNokos = require('./statusNokos');
const statusSuntik = require('./statusSuntik');
const layananNokos = require('./layananNokos');
const ubahStatus = require('./ubahStatus');
const operator = require('./operator');
const layananSuntik = require('./layananSuntik');
const saldoNokos = require('./saldoNokos');
const saldoSuntik = require('./saldoSuntik');
const topupNokos = require('./topupNokos');
const downloader = require('./downloader');
const cpanel = require('./cpanel')
const toko = require('./toko'); // <- Toko/Produk
const { pendingStatus } = require('./ubahStatus');

module.exports = async (sock, msg) => {
  const isFromMe = msg.key.fromMe;
  if (isFromMe) return;

  const sender = msg.key.remoteJid;
  const text =
    msg.message?.conversation ||
    msg.message?.extendedTextMessage?.text ||
    null;

    if (await cpanel.handleText(sock, msg)) return;
  // Downloader (auto link)
  if (await downloader.handleInput(sock, msg)) return;
if (await orderSuntik.handleText(sock, msg)) return;
  // Ubah status (multi step)
  if (await ubahStatus.handleMessage(sock, msg)) return;

  // Status NOKOS
  if (await statusNokos.handleMessage(sock, msg)) return;
 // suntik ig
if (orderSuntik.handleText && text) {
  await orderSuntik.handleText(sock, msg, text);
}
  // Owner & laporan
  if (await owner.handleMessage(sock, msg)) return;

  // Tombol native
  if (msg.message?.interactiveResponseMessage) {
    const params = msg.message.interactiveResponseMessage.nativeFlowResponseMessage?.paramsJson;
    if (params) {
      try {
        const parsed = JSON.parse(params);
        const selectedId = parsed.selectedRowId || parsed.id;
        if (selectedId) return await routeButton(sock, msg, selectedId);
      } catch (e) {
        console.warn('Gagal parsing tombol native:', e);
      }
    }
  }

  // Tombol klasik
  if (msg.message?.buttonsResponseMessage) {
    const id = msg.message.buttonsResponseMessage.selectedButtonId;
    return await routeButton(sock, msg, id);
  }

  // Tombol list
  if (msg.message?.buttonReplyMessage || msg.message?.listResponseMessage) {
    const id =
      msg.message?.buttonReplyMessage?.selectedButtonId ||
      msg.message?.listResponseMessage?.singleSelectReply?.selectedRowId;
    return await routeButton(sock, msg, id);
  }

  // Perintah teks biasa
  if (!text) return;
  if (text === 'menu') return await menu.handleMenu(sock, msg);
  if (text === 'owner') return await owner.handleMenu(sock, msg);
  if (text === 'status_nokos') return await statusNokos.handleMenu(sock, msg);
  if (text === 'ubah_status_nokos') return await ubahStatus.handleMenu(sock, msg);
  if (text.toLowerCase() === 'shop' || text.toLowerCase() === 'toko') return await toko.showMenu(sock, msg);
};

async function routeButton(sock, msg, id) {
  const sender = msg.key.remoteJid;
console.log(id)
  // Menu utama
  if (id.startsWith('menu')) return await menu.handleButton(sock, msg, id);

  // Owner
  if (id.startsWith('owner') || id.startsWith('hub_') || id.startsWith('faq_')) {
    return await owner.handleButton(sock, msg, id);
  }

  // Downloader
  if (id.startsWith('ytmp3_') || id.startsWith('ytmp4_')) return await downloader.handleButton(sock, msg, id);
if (id.startsWith('dl_')) return await downloader.askForLink(sock, msg);
  // Topup
  if (id.startsWith('bayar_') || id.startsWith('topup_nokos')) {
    return await topupNokos.handleButton(sock, msg, id);
  }

  // SMS
  if (id.startsWith('sms_nokos') || id.startsWith('refresh_sms')) {
    return await sms.handleButton(sock, msg, id);
  }

  // Order NOKOS
  if (
    id.startsWith('order_nokos') ||
    id.startsWith('order_operator_') ||
    id.startsWith('order_negara_')
  ) {
    return await orderNokos.handleButton(sock, msg, id);
  }

  // Layanan NOKOS
  if (id.startsWith('status_nokos')) return await statusNokos.handleButton(sock, msg, id);
  if (id.startsWith('layanan_nokos') || id.startsWith('negara_')) return await layananNokos.handleButton(sock, msg, id);
  if (id.startsWith('operator_nokos') || id.startsWith('operator_negara_')) return await operator.handleButton(sock, msg, id);
  if (id.startsWith('saldo_nokos')) return await saldoNokos.handleButton(sock, msg, id);

  // Toko / Produk
  if (id.startsWith('toko') || id.startsWith('produk_')) {
    return await toko.handleButton(sock, msg, id);
  }

  // Ubah Status
  if (id.startsWith('ubah_status_nokos') || pendingStatus.has(sender)) {
    return await ubahStatus.handleButton(sock, msg, id);
  }

  // Suntik Sosmed
  // Di bagian routeButton:
if (id.startsWith('order_fayupedia') || 
    id.startsWith('pilih_platform_') || 
    id.startsWith('pilih_kategori_') || 
    id.startsWith('pilih_layanan_') || id.startsWith('cek_status_')  || id.startsWith('jumlah_')) {
    return await orderSuntik.handleButton(sock, msg, id);
}
// Buat Panel (CPANEL)
  if (
    id.startsWith('buat_panel') ||
    id.startsWith('cpanel_ram_') ||
    id.startsWith('cpanel_disk_') ||
    id.startsWith('cpanel_cpu_')
  ) {
    return await cpanel.handleButton(sock, msg, id);
  }
  // Fallback jika ID tombol tidak dikenali
   console.log(id)
  console.warn(`ID tombol tidak dikenali: ${id}`);
  return await sock.sendMessage(sender, {
    text: `❌ Perintah tidak dikenali:\n*${id}*`,
  });
}