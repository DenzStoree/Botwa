module.exports = {
  prosesSuntik: async (sock, msg, session) => {
    const sender = msg.key.remoteJid;
    const state = session.get(sender);
    if (!state) return sock.sendMessage(sender, { text: "❌ Data tidak ditemukan. Ulangi proses." });

    // Contoh aksi: like post
    try {
      const ig = state.ig;
      const mediaId = await ig.media.getIdByUrl(state.target);

      for (let i = 0; i < state.jumlah; i++) {
        await ig.media.like({ mediaId, moduleInfo: { module_name: 'profile' }, d: 0 });
        await new Promise(res => setTimeout(res, 1000)); // delay per like
      }

      session.delete(sender);
      return sock.sendMessage(sender, { text: `✅ Berhasil suntik ${state.jumlah} like ke target.` });
    } catch (err) {
      console.error("❌ Suntik gagal:", err);
      return sock.sendMessage(sender, { text: "❌ Gagal melakukan suntik.\n" + (err.message || err.toString()) });
    }
  }
};