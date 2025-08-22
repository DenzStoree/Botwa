const { proto, generateWAMessageFromContent } = require("@whiskeysockets/baileys");
const axios = require("axios");

const apikeynokos = "DgXN8EhdGQHbJ3OyC1nowTiF7IWAuc";
const pendingStatus = new Map();

function formatStruk(data) {
  return `🧾 *Status Pesanan:*\nID: ${data.id}\nStatus: ${data.status}\nNomor: ${data.number}\nSMS: ${data.sms}\nService: ${data.service_name}`;
}

module.exports = {
  pendingStatus,

  handleMenu: async (sock, msg) => {
    const sender = msg.key.remoteJid;
    pendingStatus.set(sender, { stage: "wait_order_id" });
    return sock.sendMessage(sender, {
      text: "Silakan kirim *Order ID* nomor yang ingin dicek statusnya."
    }, { quoted: msg });
  },

  handleButton: async (sock, msg, id) => {
    const sender = msg.key.remoteJid;

    if (id === "status_nokos") {
      pendingStatus.set(sender, { stage: "wait_order_id" });
      return sock.sendMessage(sender, {
        text: "Silakan kirim *Order ID* nomor yang ingin dicek statusnya."
      }, { quoted: msg });
    }

    if (id.startsWith("refresh_status_")) {
      const orderId = id.replace("refresh_status_", "");
      return await module.exports.sendStatus(sock, sender, orderId, msg);
    }

    if (id.startsWith("copy_struk_")) {
      // Tombol copy di WA native hanya trigger copy teks,
      // di sini kita kasih info agar user bisa salin manual
      return sock.sendMessage(sender, {
        text: "Struk sudah siap disalin. Tekan dan tahan teks lalu pilih Salin."
      }, { quoted: msg });
    }

    return sock.sendMessage(sender, { text: "Tombol tidak dikenal." }, { quoted: msg });
  },

  handleMessage: async (sock, msg) => {
    const sender = msg.key.remoteJid;
    const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text || "";
    if (!pendingStatus.has(sender)) return false;

    const state = pendingStatus.get(sender);

    if (state.stage === "wait_order_id") {
      const orderId = text.trim();

      if (!orderId) return false;

      if (orderId.length < 3) {
        await sock.sendMessage(sender, {
          text: "Order ID terlalu pendek. Silakan kirim ID yang benar."
        }, { quoted: msg });
        return true;
      }

      // Clear state supaya tidak bentrok
      pendingStatus.delete(sender);

      // Request status ke API dan kirim hasil
      await module.exports.sendStatus(sock, sender, orderId, msg);
      return true;
    }

    return false;
  },

  sendStatus: async (sock, sender, orderId, quotedMsg) => {
    try {
      const url = `https://virtusim.com/api/json.php?api_key=${apikeynokos}&action=status&id=${orderId}`;
      const res = await axios.get(url);
      const data = res.data;

      if (!data.status) {
        await sock.sendMessage(sender, {
          text: `Gagal cek status:\n${data.msg || "Tidak diketahui."}`
        }, { quoted: quotedMsg });
        return;
      }

      const struk = formatStruk(data.data);

      // Tombol interaktif native WA
      const buttons = [
        {
          id: `copy_struk_${orderId}`,
          displayText: "Copy Struk"
        },
        {
          id: `refresh_status_${orderId}`,
          displayText: "Refresh"
        }
      ];

      const interactiveMessage = {
        text: struk,
        footer: "Denz Kroco Store",
        buttons: buttons.map(b => ({
          buttonId: b.id,
          buttonText: { displayText: b.displayText },
          type: 1
        })),
        headerType: 1
      };

      await sock.sendMessage(sender, interactiveMessage, { quoted: quotedMsg });

    } catch (err) {
      await sock.sendMessage(sender, {
        text: `Error cek status: ${err.message}`
      }, { quoted: quotedMsg });
    }
  }
};