const { proto, generateWAMessageFromContent } = require("@whiskeysockets/baileys");
const axios = require("axios");

const apikeynokos = "fbWEoJD39rlOxeUvGyCIH8nVFP10dw";

module.exports = {
  handleMenu: async (sock, msg) => {
    return await module.exports.handleButton(sock, msg, "operator_nokos");
  },

  handleButton: async (sock, msg, id) => {
    const sender = msg.key.remoteJid;

    // Tampilkan daftar negara
    if (id === "operator_nokos") {
      try {
        const res = await axios.get(`https://virtusim.com/api/v2/json.php?api_key=${apikeynokos}&action=list_country`);
        const data = res.data.data;

        const negaraSections = [
          {
            title: "Pilih Negara",
            rows: data.map(neg => ({
              title: neg.country_name,
              description: `Klik untuk lihat operator`,
              id: `operator_negara_${neg.country_name.replace(/\s/g, "_")}`
            }))
          }
        ];

        const buttons = [
          {
            name: "single_select",
            buttonParamsJson: JSON.stringify({
              title: "Daftar Negara",
              sections: negaraSections
            })
          }
        ];

        const content = {
          viewOnceMessage: {
            message: {
              interactiveMessage: proto.Message.InteractiveMessage.create({
                body: { text: "Silakan pilih negara untuk melihat operator:" },
                footer: { text: "Denz Kroco Store" },
                header: { title: "OPERATOR NOKOS", hasMediaAttachment: false },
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

      } catch (e) {
        console.error("Gagal ambil negara:", e);
        return await sock.sendMessage(sender, { text: "Gagal mengambil daftar negara." });
      }
    }

    // Tampilkan daftar operator berdasarkan negara (pakai nama)
    if (id.startsWith("operator_negara_")) {
      const negaraNama = id.replace("operator_negara_", "").replace(/_/g, " ");

      try {
        const res = await axios.get(`https://virtusim.com/api/v2/json.php?api_key=${apikeynokos}&action=list_operator&country=${encodeURIComponent(negaraNama)}`);
        const operatorList = res.data.data;

        if (!Array.isArray(operatorList) || operatorList.length === 0) {
          return await sock.sendMessage(sender, { text: `Tidak ditemukan operator untuk negara *${negaraNama}*.` });
        }

        let pesan = `*DAFTAR OPERATOR - ${negaraNama}*\n\n`;
        operatorList.forEach(op => {
          pesan += `- ${op}\n`;
        });

        return await sock.sendMessage(sender, { text: pesan }, { quoted: msg });
      } catch (err) {
        console.error("Gagal ambil operator:", err);
        return await sock.sendMessage(sender, { text: `Gagal mengambil operator untuk negara *${negaraNama}*.` });
      }
    }

    return await sock.sendMessage(sender, { text: "Perintah tidak dikenali." });
  }
};