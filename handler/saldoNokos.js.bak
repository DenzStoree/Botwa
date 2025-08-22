module.exports = {
  handleButton: async (sock, msg, id) => {
    const sender = msg.key.remoteJid;
    await sock.sendMessage(sender, { text: `Kamu menekan tombol LAYANAN SUNTIK (ID: ${id})` });
  }
};