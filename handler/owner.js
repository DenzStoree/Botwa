const { proto, generateWAMessageFromContent } = require("@whiskeysockets/baileys"); const moment = require("moment-timezone");

const pendingReport = new Map();

const ownerJid = "6283842155959@s.whatsapp.net"; // Ganti nomor owner

module.exports = { pendingReport,

handleMenu: async (sock, msg) => { return await module.exports.handleButton(sock, msg, 'owner'); },

handleButton: async (sock, msg, id) => { const sender = msg.key.remoteJid;

if (id === "owner") {
  const pertanyaanSections = [
    {
      title: "𝙿𝙴𝚁𝚃𝙰𝙽𝚈𝙰𝙰𝙽 𝚃𝙴𝚁𝙺𝙰𝙸𝚃 𝙱𝙾𝚃",
      rows: [
        { title: "𝙲𝙰𝚁𝙰 𝙾𝚁𝙳𝙴𝚁", description: "Klik untuk info cara order", id: "hub_order" },
        { title: "𝙲𝙰𝚁𝙰 𝙲𝙴𝙺 𝙸𝙳", description: "Klik untuk info cek id layanan", id: "hub_id" },
        { title: "𝙲𝙰𝚁𝙰 𝚃𝙾𝙿𝚄𝙿", description: "Panduan isi saldo", id: "faq_topup" },
        { title: "𝙲𝙴𝙺 𝚂𝙰𝙻𝙳𝙾", description: "Cek saldo akun kamu", id: "faq_ceksaldo" },
        { title: "𝙲𝙰𝚁𝙰 𝙶𝚄𝙽𝙰𝙺𝙰𝙽 𝙽𝙾𝙺𝙾𝚂", description: "Panduan memakai nomor virtual", id: "faq_gunakan_nokos" },
        { title: "𝙲𝙰𝚁𝙰 𝚄𝙱𝙰𝙷 𝚂𝚃𝙰𝚃𝚄𝚂", description: "Ubah status order seperti selesai/resend", id: "faq_ubahstatus" },
        { title: "𝙱𝙴𝙳𝙰 𝙽𝙾𝙺𝙾𝚂 & 𝚂𝚄𝙽𝚃𝙸𝙺", description: "Penjelasan dua layanan berbeda", id: "faq_beda_layanan" },
        { title: "𝙿𝙴𝙽𝙹𝙴𝙻𝙰𝚂𝙰𝙽 𝙼𝙴𝙽𝚄", description: "Penjelasan fungsi-fungsi dalam bot", id: "faq_penjelasan_menu" },
        { title: "𝙺𝙴𝚂𝙰𝙻𝙰𝙷𝙰𝙽 𝙿𝙴𝚂𝙰𝙽 𝚂𝙰𝙻𝙰𝙷", description: "Kenapa pesan dari bot kadang salah?", id: "faq_pesan_salah" },
        { title: "𝙲𝙰𝚁𝙰 𝙷𝚄𝙱𝚄𝙽𝙶𝙸 𝙾𝚆𝙽𝙴𝚁", description: "Cara kirim pesan langsung ke owner", id: "faq_owner" }
      ]
    },
    {
      title: "𝚂𝙰𝚁𝙰𝙽 & 𝙿𝙴𝚁𝙺𝙴𝙼𝙱𝙰𝙽𝙶𝙰𝙽",
      rows: [
        { title: "𝚁𝙴𝚀 𝙵𝙸𝚃𝚄𝚁 𝙱𝙰𝚁𝚄", description: "Kirim saran fitur baru", id: "faq_report" }
      ]
    },
    {
      title: "𝙻𝙰𝙿𝙾𝚁𝙰𝙽 𝙱𝚄𝙶 / 𝙼𝙰𝚂𝙰𝙻𝙰𝙷",
      rows: [
        { title: "𝙻𝙰𝙿𝙾𝚁𝙺𝙰𝙽 𝙼𝙰𝚂𝙰𝙻𝙰𝙷 / 𝚁𝙴𝙿𝙾𝚁𝚃", description: "Kirim laporan ke owner", id: "faq_report" }
      ]
    }
  ];

  const content = {
    viewOnceMessage: {
      message: {
        interactiveMessage: proto.Message.InteractiveMessage.create({
          body: {
            text: "Halo! Ada yang bisa kami bantu?\n\nSilakan pilih pertanyaan yang sesuai dari daftar di bawah ini, atau langsung hubungi Owner jika perlu bantuan lebih lanjut."
          },
          footer: {
            text: "⚙️ DENZ KROCO SUPPORT CENTER"
          },
          header: {
            title: "✨ HUBUNGI OWNER ✨",
            hasMediaAttachment: false
          },
          nativeFlowMessage: {
            buttons: [
              {
                name: "single_select",
                buttonParamsJson: JSON.stringify({
                  title: "📋 Pilih Pertanyaan",
                  sections: pertanyaanSections
                })
              },
              {
                name: "cta_url",
                buttonParamsJson: JSON.stringify({
                  display_text: "▶️ Subscribe YouTube",
                  url: "https://youtube.com/@denzofc",
                  merchant_url: "https://youtube.com/@denzofc"
                })
              },
              {
                name: "cta_url",
                buttonParamsJson: JSON.stringify({
                  display_text: "📞 Hubungi Owner",
                  url: "https://wa.me/6283842155959",
                  merchant_url: "https://wa.me/6283842155959"
                })
              }
            ]
          }
        })
      }
    }
  };

  const msgContent = generateWAMessageFromContent(sender, content, {
    userJid: sender,
    quoted: msg
  });

  return await sock.relayMessage(sender, msgContent.message, { messageId: msgContent.key.id });
}

if (id === "faq_report") {
  pendingReport.set(sender, true);
  return await sock.sendMessage(sender, {
    text: "📝 Silakan ketik dan kirim isi laporan atau saran yang ingin kamu sampaikan ke owner. Minimal 3 karakter ya."
  });
}

const responses = {
  hub_order: "🛒 *Cara Order:*\nKetik *layanan nokos* untuk melihat dan memilih layanan yang tersedia.",
  hub_id: "🆔 *Cek ID Layanan:*\nGunakan perintah *layanan nokos* lalu pilih layanan untuk melihat ID.",
  faq_topup: "💰 *Topup Saldo:*\nKetik *topup* atau gunakan menu *Topup* untuk isi saldo dengan QRIS.",
  faq_ceksaldo: "📊 *Cek Saldo:*\nKetik *ceksaldo* untuk melihat saldo akun kamu.",
  faq_gunakan_nokos: "☎️ *Gunakan Nomor Nokos:*\nSetelah order, gunakan tombol *cek SMS* untuk ambil kode OTP.",
  faq_ubahstatus: "🔁 *Ubah Status Order:*\nKetik *ubahstatus*, lalu masukkan ID order dan pilih status baru (Selesai / Resend / Cancel).",
  faq_beda_layanan: "❓ *Perbedaan Nokos & Suntik:*\n*NOKOS* = beli nomor OTP, *SUNTIK* = aktivasi akun via sistem.",
  faq_penjelasan_menu: "📖 *Penjelasan Menu:*\nBot ini punya fitur: order, topup, cek saldo, suntik sosmed, dll.",
  faq_pesan_salah: "⚠️ *Pesan Salah?:*\nBiasanya karena format salah/kode salah. Pastikan input kamu benar ya.",
  faq_owner: "👑 *Hubungi Owner:*\nGunakan tombol *Hubungi Owner* atau langsung ke: wa.me/6283842155959"
};

if (responses[id]) {
  return await sock.sendMessage(sender, { text: responses[id] });
}

return await sock.sendMessage(sender, {
  text: `Maaf, fitur untuk pilihan *${id}* belum tersedia.`
});

},

handleMessage: async (sock, msg) => { const sender = msg.key.remoteJid; const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text || "";

if (pendingReport.has(sender)) {
  if (text.trim().length < 3) {
    /*await sock.sendMessage(sender, {
      text: "Isi laporan terlalu pendek. Mohon ketik laporan dengan minimal 3 karakter."
    });*/
    return true;
  }

  pendingReport.delete(sender);

  const waktu = moment().tz("Asia/Jakarta").format("YYYY-MM-DD HH:mm:ss");

  const laporan = `*LAPORAN DARI USER*\n` +
    `ID/WA: ${sender}\n` +
    `Tanggal: ${waktu}\n\n` +
    `Isi Laporan:\n${text.trim()}`;

  await sock.sendMessage(ownerJid, { text: laporan });

  await sock.sendMessage(sender, {
    text: "✅ Laporan kamu sudah kami terima. Terima kasih telah membantu kami memperbaiki dan mengembangkan layanan."
  });

  return true;
}

const isOwner = sender === ownerJid;
const isReply = !!msg.message.extendedTextMessage?.contextInfo?.quotedMessage;

if (isOwner && isReply) {
  const quoted = msg.message.extendedTextMessage.contextInfo;
  const originalMsg = quoted.quotedMessage;

  const originalText =
    originalMsg.conversation ||
    originalMsg.extendedTextMessage?.text ||
    "";

  if (originalText.includes("LAPORAN DARI USER")) {
    const match = originalText.match(/ID\/WA:\s*(\S+)/);
    if (match) {
      const userJid = match[1];
      const replyText = msg.message.extendedTextMessage.text || "";

      if (replyText.trim().length > 0) {
        await sock.sendMessage(userJid, {
          text: `📩 *Balasan dari Owner:*\n\n${replyText}`,
        });

        await sock.sendMessage(ownerJid, {
          text: `✅ Balasan berhasil dikirim ke user ${userJid}`,
          quoted: msg,
        });
      }
    }
  }
}

return false;

} }

