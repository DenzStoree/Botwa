const { proto, generateWAMessageFromContent } = require('@whiskeysockets/baileys');
const fiturig = require('./fiturig');
const session = new Map();

const layanan = {
  instagram: [
    {
      title: "Instagram Like",
      description: "50 Like – Durasi 1 Menit – Rp500",
      id: "suntik_instagram_like"
    },
    {
      title: "Instagram Followers",
      description: "100 Followers – Instant – Rp1500",
      id: "suntik_instagram_followers"
    }
  ]
};

module.exports = {
  handleButton: async (sock, msg, id) => {
    const sender = msg.key.remoteJid;

    if (id === 'layanan_suntik') {
      const sections = Object.keys(layanan).map(kat => ({
        title: kat.toUpperCase(),
        rows: layanan[kat]
      }));

      const buttons = [{
        name: "single_select",
        buttonParamsJson: JSON.stringify({
          title: "Daftar Layanan Suntik",
          sections
        })
      }];

      const content = {
        viewOnceMessage: {
          message: {
            interactiveMessage: proto.Message.InteractiveMessage.create({
              body: { text: "Silakan pilih layanan suntik:" },
              footer: { text: "Denz Kroco Store" },
              header: { title: "LAYANAN SUNTIK", hasMediaAttachment: false },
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

    if (id.startsWith('suntik_instagram_')) {
      const layanan = id.replace('suntik_instagram_', '');
      session.set(sender, { step: 'await_username', layanan });
      return sock.sendMessage(sender, { text: "Masukkan username akun IG fake:" });
    }

    if (id === 'proses_suntik') {
      return await fiturig.prosesSuntik(sock, msg, session);
    }
  },

  handleText: async (sock, msg, text) => {
    const sender = msg.key.remoteJid;
    const state = session.get(sender);
    if (!state) return;

    switch (state.step) {
      case 'await_username':
        state.username = text;
        state.step = 'await_password';
        session.set(sender, state);
        return sock.sendMessage(sender, { text: "Masukkan password akun IG fake:" });

      case 'await_password':
        state.password = text;
        const login = require('./igLogin');
        const result = await login(state.username, state.password);

        if (!result.success) {
          session.delete(sender);
          return sock.sendMessage(sender, { text: `❌ Login gagal:\n${result.error}` });
        }

        state.ig = result.ig;
        state.step = 'await_target';
        session.set(sender, state);
        return sock.sendMessage(sender, { text: "✅ Login berhasil!\nKirim link target (post IG):" });

      case 'await_target':
        state.target = text.trim();
        state.step = 'await_jumlah';
        session.set(sender, state);
        return sock.sendMessage(sender, { text: "Masukkan jumlah suntikan (contoh: 50):" });

      case 'await_jumlah':
        const jumlah = parseInt(text);
        if (isNaN(jumlah) || jumlah <= 0) {
          return sock.sendMessage(sender, { text: "❌ Jumlah tidak valid. Kirim angka." });
        }

        state.jumlah = jumlah;
        session.set(sender, state);

        const ringkasan = `
🧾 Rangkuman Order:
- Akun Fake: ${state.username}
- Layanan: ${state.layanan}
- Target: ${state.target}
- Jumlah: ${state.jumlah}

✅ Klik tombol untuk lanjut proses.
        `;

        const btn = {
          viewOnceMessage: {
            message: {
              interactiveMessage: proto.Message.InteractiveMessage.create({
                body: { text: ringkasan },
                footer: { text: "Denz Kroco Store" },
                header: { title: "KONFIRMASI ORDER", hasMediaAttachment: false },
                nativeFlowMessage: {
                  buttons: [
                    {
                      name: "quick_reply",
                      buttonParamsJson: JSON.stringify({
                        display_text: "✅ PROSES",
                        id: "proses_suntik"
                      })
                    },
                    {
                      name: "quick_reply",
                      buttonParamsJson: JSON.stringify({
                        display_text: "🔁 ULANGI",
                        id: "layanan_suntik"
                      })
                    }
                  ]
                }
              })
            }
          }
        };

        const msgContent = generateWAMessageFromContent(sender, btn, {
          userJid: sender,
          quoted: msg
        });

        return await sock.relayMessage(sender, msgContent.message, {
          messageId: msgContent.key.id
        });

      default:
        session.delete(sender);
        return sock.sendMessage(sender, { text: "⚠️ Terjadi kesalahan, ulangi dari awal." });
    }
  }
};