const { proto, generateWAMessageFromContent } = require("@whiskeysockets/baileys");
const axios = require("axios");

const apikeynokos = "DgXN8EhdGQHbJ3OyC1nowTiF7IWAuc";

module.exports = {
  handleMenu: async (sock, msg) => {
    return await module.exports.handleButton(sock, msg, "layanan_nokos");
  },

  handleButton: async (sock, msg, id) => {
    const sender = msg.key.remoteJid;

    // Jika klik menu utama layanan nokos
    if (id === "layanan_nokos") {
      try {
        const res = await axios.get(`https://virtusim.com/api/v2/json.php?api_key=${apikeynokos}&action=list_country`);
        const data = res.data.data;

        const negaraSections = [
          {
            title: "Pilih Negara",
            rows: data.map(neg => ({
              title: neg.country_name,
              description: `Kode: ${neg.country_code}`,
              id: `negara_${neg.country_name}` // pakai ID negara
            }))
          }
        ];

        const buttons = [
          {
            name: "single_select",
            buttonParamsJson: JSON.stringify({
              title: "Daftar Negara Layanan",
              sections: negaraSections
            })
          }
        ];

        const content = {
          viewOnceMessage: {
            message: {
              interactiveMessage: proto.Message.InteractiveMessage.create({
                body: { text: "Silakan pilih negara layanan NOKOS:" },
                footer: { text: "Denz Kroco Store" },
                header: { title: "LAYANAN NOKOS", hasMediaAttachment: false },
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
      } catch (err) {
        console.error("Gagal ambil negara:", err);
        return await sock.sendMessage(sender, { text: "Gagal mengambil data negara." });
      }
    }

    // Jika user memilih negara tertentu
    if (id.startsWith("negara_")) {
      const countryId = id.split("_")[1];

      try {
        const url = `https://virtusim.com/api/json.php?api_key=${apikeynokos}&action=services&country=${countryId}`;
        const res = await axios.get(url);

        if (res.data.status) {
          let pesan = `*DAFTAR LAYANAN*\nUntuk negara ID ${countryId}\n\n`;
          res.data.data.forEach(l => {
            pesan += `ID: ${l.id}
Nama: ${l.name}
Harga: ${l.price}
Tersedia: ${l.tersedia}
Kategori: ${l.category}\n\n`;
          });

          return await sock.sendMessage(sender, { text: pesan }, { quoted: msg });
        } else {
          return await sock.sendMessage(sender, { text: `Gagal mengambil layanan negara ${countryId}.` });
        }
      } catch (err) {
        console.error("Gagal ambil layanan:", err);
        return await sock.sendMessage(sender, { text: "Gagal ambil layanan negara." });
      }
    }

    return await sock.sendMessage(sender, { text: "Input tidak dikenal." });
  }
};