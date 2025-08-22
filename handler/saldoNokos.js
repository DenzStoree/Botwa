const axios = require("axios");

const apikeynokos = "DgXN8EhdGQHbJ3OyC1nowTiF7IWAuc";

module.exports = {
  handleMenu: async (sock, msg) => {
    return await module.exports.handleButton(sock, msg, "cek_saldo");
  },

  handleButton: async (sock, msg, id) => {
    const sender = msg.key.remoteJid;

    if (id === "saldo_nokos") {
      const url = `https://virtusim.com/api/v2/json.php?api_key=${apikeynokos}&action=balance`;

      try {
        const response = await axios.get(url);
        const saldo = response.data?.balance || "0";
        const sald = `${saldo}000000`; // karena amount1000 = satuan 0.000001

        const teks = `───────•••───────
𝐎𝐖𝐍𝐄𝐑 : ${global.owner}
𝐒𝐀𝐋𝐃𝐎 𝐎𝐖𝐍𝐄𝐑 : Rp${parseInt(saldo).toLocaleString()}
───────•••───────`;

        await sock.relayMessage(sender, {
          requestPaymentMessage: {
            currencyCodeIso4217: 'IDR',
            amount1000: Number(sald),
            requestFrom: sender,
            noteMessage: {
              extendedTextMessage: {
                text: teks,
                contextInfo: {
                  externalAdReply: {
                    title: "Denz Kroco Store",
                    mediaType: 1,
                    showAdAttribution: true
                  }
                }
              }
            }
          }
        }, { messageId: msg.key.id });

      } catch (error) {
        console.error("Gagal cek saldo:", error);
        await sock.sendMessage(sender, { text: "Gagal mengambil saldo. Coba lagi nanti." }, { quoted: msg });
      }

      return;
}

    return await sock.sendMessage(sender, { text: "Perintah cek saldo tidak dikenali." });
  }
};