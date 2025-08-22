const axios = require("axios");

module.exports = {
  handleMenu: async (sock, msg) => {
    const sender = msg.key.remoteJid;

    try {
      const { data } = await axios.post("https://fayupedia.id/api/balance", {
        api_id: "20938",
        api_key: "hklglw-effhfr-t3pktc-hywrq5-idcuyv"
      });

      if (data.status) {
        const saldonya = `${data.balance}000000`;
        const teks = `───────•••───────
𝐎𝐖𝐍𝐄𝐑 : ${global.owner}
𝐒𝐀𝐋𝐃𝐎 : ${data.balance}
───────•••───────`;

        await sock.relayMessage(sender, {
          requestPaymentMessage: {
            currencyCodeIso4217: "IDR",
            amount1000: Number(saldonya),
            requestFrom: msg.key.participant || sender,
            noteMessage: {
              extendedTextMessage: {
                text: teks,
                contextInfo: {
                  externalAdReply: {
                    title: "Cek Saldo Berhasil",
                    body: "Denz Kroco Store",
                    thumbnailUrl: "",
                    mediaType: 1,
                    showAdAttribution: true
                  }
                }
              }
            }
          }
        }, {});
      } else {
        await sock.sendMessage(sender, { text: "Gagal mengambil saldo." }, { quoted: msg });
      }
    } catch (err) {
      console.error("Gagal ambil saldo:", err);
      await sock.sendMessage(sender, { text: "Terjadi kesalahan saat cek saldo." }, { quoted: msg });
    }
  }
};