const { proto, generateWAMessageFromContent } = require("@whiskeysockets/baileys");
const axios = require("axios");
const fs = require("fs");
const path = require("path");

const apikeynokos = "bW5kGLEVyFtuH3vs2mgZCirUTazNJn"; // Ganti dengan API key asli kamu

module.exports = {
  handleMenu: async (sock, msg) => {
    return await module.exports.handleButton(sock, msg, "topup_nokos");
  },

  handleButton: async (sock, msg, id) => {
    const sender = msg.key.remoteJid;

    if (id === "topup_nokos") {
      const topupSections = [
        {
          title: "Pilih Nominal Topup",
          rows: [
            { title: "2K", description: "Rp 2.000", id: "bayar_2000" },
            { title: "3K", description: "Rp 3.000", id: "bayar_3000" },
            { title: "4K", description: "Rp 4.000", id: "bayar_4000" },
            { title: "5K", description: "Rp 5.000", id: "bayar_5000" },
            { title: "10K", description: "Rp 10.000", id: "bayar_10000" },
            { title: "15K", description: "Rp 15.000", id: "bayar_15000" },
            { title: "20K", description: "Rp 20.000", id: "bayar_20000" }
          ]
        }
      ];

      const buttons = [
        {
          name: "single_select",
          buttonParamsJson: JSON.stringify({
            title: "Menu Topup NOKOS",
            sections: topupSections
          })
        },
        {
          name: "cta_url",
          buttonParamsJson: JSON.stringify({
            display_text: "𝚂𝚄𝙱𝚂𝙲𝚁𝙴𝙰𝙱𝙴",
            url: "https://youtube.com/@denzofc",
            merchant_url: "https://youtube.com/@denzofc"
          })
        },
        {
          name: "cta_url",
          buttonParamsJson: JSON.stringify({
            display_text: "|| 𝙷𝚄𝙱 𝙾𝚆𝙽𝙴𝚁 ||",
            url: "https://wa.me/6283842155959",
            merchant_url: "https://youtube.com/@denzofc"
          })
        }
      ];

      const content = {
        viewOnceMessage: {
          message: {
            interactiveMessage: proto.Message.InteractiveMessage.create({
              body: { text: `Silakan pilih nominal topup di bawah ini:` },
              footer: { text: "Denz Kroco Store" },
              header: { title: "TOPUP SALDO NOKOS", hasMediaAttachment: false },
              nativeFlowMessage: { buttons }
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

    if (id.startsWith("bayar_")) {
      const amountStr = id.split("_")[1];
      const amount = parseInt(amountStr);
      if (isNaN(amount)) {
        return sock.sendMessage(sender, { text: "Nominal topup tidak valid." });
      }

      const url = `https://virtusim.com/api/v2/json.php?api_key=${apikeynokos}&action=deposit&method=20&amount=${amount}&phone=${sender}`;

      try {
        const response = await axios.get(url);
        const data = response.data;

        // Path absolut file fallback QR lokal
        const fallbackQRPath = path.resolve(__dirname, "../handler/qris_cahe/qris_topup_20000.png");

        if (data.status && data.data && data.data.qr) {
          const qrData = data.data.qr;

          if (typeof qrData === "string" && qrData.startsWith("data:image")) {
            // QR dari API berupa base64 data URI
            const base64Data = qrData.split(",")[1];
            await sock.sendMessage(sender, {
              image: Buffer.from(base64Data, "base64"),
              caption: `Scan QR ini untuk bayar *Rp${amount.toLocaleString()}*.`
            });
          } else {
            // QR tidak valid, kirim fallback lokal + pesan halus
            await sock.sendMessage(sender, {
              image: { url: fallbackQRPath },
              caption: `Mohon lakukan pembayaran sebesar *Rp${amount.toLocaleString()}* terlebih dahulu sebelum melanjutkan proses.`
            });
          }
        } else {
          // status pending / error, kirim fallback + pesan halus
          await sock.sendMessage(sender, {
            image: { url: fallbackQRPath },
            caption: `Mohon lakukan pembayaran sebesar *Rp${amount.toLocaleString()}* terlebih dahulu sebelum melanjutkan proses.`
          });
        }
      } catch (err) {
        console.error(err);
        await sock.sendMessage(sender, { text: "Terjadi kesalahan saat request topup." });
      }

      return;
    }

    return await sock.sendMessage(sender, { text: "Menu belum tersedia atau salah input." });
  }
};