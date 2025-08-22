module.exports = {
  handleMenu: async (sock, msg) => {
    return await module.exports.handleButton(sock, msg, "toko");
  },

  handleButton: async (sock, msg, id) => {
    const sender = msg.key.remoteJid;

    if (id === "toko") {
      try {
        await sock.sendMessage(sender, {
          text: "#tersedia\n - script full button\n - script cpanel full button\n #panel denz\n - 1-10gb panel  pterodactyl\n- unlimited panel\n#store/seller\n- reseller panel/suntik sosmed\n- admin panel\n- admin reseller tik505\n> hub own jika minat.",
         // title: "STORE DENZ",
          subtitle: "© script by denz",
          footer: `minat? hub kami`,
          viewOnce: true,
          shop: 1,
          id: "24023123127323818", // ID produk dari link wa.me
        }, { quoted: msg });
      } catch (err) {
        console.error("Gagal kirim pesan toko:", err);
        return await sock.sendMessage(sender, { text: "Gagal membuka katalog toko." }, { quoted: msg });
      }
    }
  }
};