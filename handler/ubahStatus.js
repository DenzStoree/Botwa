const { proto, generateWAMessageFromContent } = require("@whiskeysockets/baileys");
const axios = require("axios");

const apikeynokos = "DgXN8EhdGQHbJ3OyC1nowTiF7IWAuc";
const pendingStatus = new Map();

function getStatusName(status) {
  switch (status) {
    case "1": return "Ready";
    case "2": return "Cancel";
    case "3": return "Resend";
    case "4": return "Selesai";
    default: return "Status tidak diketahui";
  }
}

module.exports = {
  pendingStatus,

  handleMenu: async (sock, msg) => {
    const sender = msg.key.remoteJid;
    pendingStatus.set(sender, { stage: "wait_order_id" });
    return sock.sendMessage(sender, {
      text: "Silakan kirim *Order ID* nomor yang ingin diubah statusnya."
    }, { quoted: msg });
  },

  handleButton: async (sock, msg, id) => {
    const sender = msg.key.remoteJid;

    if (id === "ubah_status_nokos") {
      pendingStatus.set(sender, { stage: "wait_order_id" });
      return sock.sendMessage(sender, {
        text: "Silakan kirim *Order ID* nomor yang ingin diubah statusnya."
      }, { quoted: msg });
    }

    if (id.startsWith("status_")) {
      if (!pendingStatus.has(sender)) {
        return sock.sendMessage(sender, {
          text: "Tidak ada proses ubah status yang aktif. Silakan mulai dari menu."
        });
      }

      const status = id.split("_")[1];
      const state = pendingStatus.get(sender);

      if (state.stage !== "wait_status") {
        return sock.sendMessage(sender, { text: "Status tidak sesuai urutan proses." });
      }

      const orderId = state.orderId;
      const url = `https://virtusim.com/api/json.php?api_key=${apikeynokos}&action=set_status&id=${orderId}&status=${status}`;

      try {
        const res = await axios.get(url);
        const data = res.data;

        if (data.status) {
          await sock.sendMessage(sender, {
            text: `Berhasil mengubah status nomor!\nStatus: ${getStatusName(status)}\nNomor: ${data.data.number}\nService: ${data.data.service_name}`
          });
        } else {
          await sock.sendMessage(sender, {
            text: `Gagal mengubah status nomor!\n${data.msg || data.data?.msg || 'Tidak diketahui.'}`
          });
        }
      } catch (err) {
        await sock.sendMessage(sender, { text: `Error saat mengubah status: ${err.message}` });
      }

      pendingStatus.delete(sender);
      return;
    }

    return sock.sendMessage(sender, { text: "Tombol tidak dikenal." });
  },

  handleMessage: async (sock, msg) => {
    const sender = msg.key.remoteJid;
    const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text || "";
    if (!pendingStatus.has(sender)) return false;

    const state = pendingStatus.get(sender);

    if (state.stage === "wait_order_id") {
      const orderId = text.trim();

      if (!orderId) return false; // Jangan tanggapi pesan kosong

      if (orderId.length < 3) {
        await sock.sendMessage(sender, {
          text: "Order ID terlalu pendek. Silakan kirim ID yang benar."
        });
        return true;
      }

      pendingStatus.set(sender, { stage: "wait_status", orderId });

      const sections = [{
        title: "Pilih Status Baru",
        rows: [
          { title: "Ready", description: "Status aktif", id: "status_1" },
          { title: "Cancel", description: "Batalkan order", id: "status_2" },
          { title: "Resend", description: "Kirim ulang kode", id: "status_3" },
          { title: "Selesai", description: "Tandai selesai", id: "status_4" }
        ]
      }];

      const buttons = [{
        name: "single_select",
        buttonParamsJson: JSON.stringify({
          title: `Ubah Status - Order ID: ${orderId}`,
          sections
        })
      }];

      const content = {
        viewOnceMessage: {
          message: {
            interactiveMessage: proto.Message.InteractiveMessage.create({
              body: { text: `Pilih status baru untuk *${orderId}*:` },
              footer: { text: "Denz Kroco Store" },
              header: { title: "Ubah Status NOKOS", hasMediaAttachment: false },
              nativeFlowMessage: { buttons }
            })
          }
        }
      };

      const msgContent = generateWAMessageFromContent(sender, content, {
        userJid: sender,
        quoted: msg
      });

      await sock.relayMessage(sender, msgContent.message, { messageId: msgContent.key.id });
      return true;
    }

    return false;
  }
};