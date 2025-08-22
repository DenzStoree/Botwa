const { proto, generateWAMessageFromContent } = require("@whiskeysockets/baileys");
const axios = require("axios");

const userState = {}; // Menandai user yang sedang menunggu input

module.exports = {
  askForLink: async (sock, msg) => {
    const sender = msg.key.remoteJid;
    userState[sender] = true;

    const teks = `🔗 Silakan kirim link yang ingin kamu dowload

*Selagi anda menunggu! sebaiknya anda ngopi terlebih dahulu ☕*`;

    await sock.sendMessage(sender, {
      text: teks
    });
  },

  handleInput: async (sock, msg) => {
    const sender = msg.key.remoteJid;
    if (!userState[sender]) return false;

    const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text;
    if (!text) return false;

    delete userState[sender]; // reset status input user

    const isValidUrl = /(tiktok\.com|instagram\.com|youtube\.com|youtu\.be|facebook\.com|xnxx\.com|spotify\.com)/.test(text);
    if (!isValidUrl) {
      await sock.sendMessage(sender, {
  react: {
    text: "❌", // proses...
    key: msg.key
  }
});
      return true;
    }

    await sock.sendMessage(sender, {
  react: {
    text: "✨", // proses...
    key: msg.key
  }
});

    try {
      if (text.includes('spotify.com')) {
        const { data } = await axios.get(`https://api.vreden.my.id/api/spotify?url=${encodeURIComponent(text)}`);
        await sock.sendMessage(sender, {
          audio: { url: data.result.music },
          mimetype: 'audio/mpeg',
          ptt: true
        }, { quoted: msg });
      }

      else if (text.includes('xnxx.com')) {
        const { data } = await axios.get(`https://api.vreden.my.id/api/xnxxdl?query=${encodeURIComponent(text)}`);
        await sock.sendMessage(sender, {
          video: { url: data.result.result.files.low },
          caption: data.result.result.title
        });
      }

      else if (text.includes('facebook.com')) {
        const { data } = await axios.get(`https://api.vreden.my.id/api/fbdl?url=${encodeURIComponent(text)}`);
        if (data.status === 200 && data.data?.hd_url) {
          await sock.sendMessage(sender, {
            video: { url: data.data.hd_url },
            caption: '✅ Berikut video dari Facebook.'
          });
        } else {
          await sock.sendMessage(sender, { text: '⚠️ Gagal mengambil video Facebook.' });
        }
      }

      else if (text.includes('instagram.com')) {
        const { data } = await axios.get(`https://api.vreden.my.id/api/download/instagram2?url=${encodeURIComponent(text)}`);
        if (data.status === 200 && data.result.status) {
  await sock.sendMessage(sender, {
  react: {
    text: "✅", // proses...
    key: msg.key
  }

});
          const media = data.result.media[0];
          const isVideo = media.type === 'video';
          await sock.sendMessage(sender, {
            [isVideo ? 'video' : 'image']: { url: media.url },
            caption: `✅ Berikut ${isVideo ? 'video' : 'foto'} dari Instagram.`
          });
        } else {
          await sock.sendMessage(sender, { text: '⚠️ Gagal mengambil media Instagram.' });
        }
      }

      else if (text.includes('tiktok.com')) {
        const { data } = await axios.get(`https://api.vreden.my.id/api/tiktok?url=${encodeURIComponent(text)}`);
        if (data.status === 200 && data.result.status) {
await sock.sendMessage(sender, {
  react: {
    text: "✅", // proses...
    key: msg.key
  }
});
          const video = data.result.data.find(v => v.type === 'nowatermark_hd') || data.result.data[0];
          const datanya = data.result
          const stats = datanya.stats
          const capp = ` 乂  *T I K T O K*

	◦  *ID* : ${datanya.id}
	◦  *Author* : ${datanya.author.fullname}
	◦  *Views* :  ${stats.views}
	◦  *Likes* : ${stats.likes}
	◦  *Comments* :  ${stats.comment}
	◦  *Shares* :  ${stats.share}
	◦  *Saved* : ${stats.download}
	◦  *Posted At* : ${datanya.taken_at}

乂  *C A P T I O N*
${datanya.title}`
          await sock.sendMessage(sender, {
            video: { url: video.url },
            caption: capp
          });
        } else {
          await sock.sendMessage(sender, { text: '⚠️ Gagal mengambil video TikTok.' });
        }
      }

      else if (text.includes('youtube.com') || text.includes('youtu.be')) {
        const { data } = await axios.get(`https://api.vreden.my.id/api/ytmp3?url=${encodeURIComponent(text)}`);
        if (data.status === 200 && data.result.status) {
    await sock.sendMessage(sender, {
  react: {
    text: "ℹ️", // proses...
    key: msg.key
  }
});
          const { title, thumbnail, duration, author } = data.result.metadata;

          const caption = `🎬 *${title}*\n⏱️ *Durasi:* ${duration.timestamp}\n👤 *Channel:* ${author.name}\n\nSilakan pilih format download:`;

          const menuMessage = generateWAMessageFromContent(sender, {
            viewOnceMessage: {
              message: {
                interactiveMessage: proto.Message.InteractiveMessage.create({
                  body: { text: caption },
                  footer: { text: "Downloader by denz-official" },
                  header: {
                    title: "YouTube Downloader",
                    hasMediaAttachment: false,
                  },
                  nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.create({
                    buttons: [
                      {
                        name: "single_select",
                        buttonParamsJson: JSON.stringify({
                          title: "𝙿𝙸𝙻𝙸𝙷 𝙵𝙾𝚁𝙼𝙰𝚃 𝙵𝙸𝙻𝙴",
                          sections: [
                            {
                              title: "🎵 AUDIO / 𝙼𝙿4",
                              rows: [
                                {
                                  id: `ytmp3_${text}`,
                                  title: "🔊 𝚅𝙾𝙸𝙲𝙴 𝙽𝙾𝚃",
                                  description: "𝙿𝙴𝚂𝙰𝙽 𝚂𝚄𝙰𝚁𝙰"
                                },
                                {
                                  id: `ytmp4_${text}`,
                                  title: "🎥 𝙼𝙿4",
                                  description: "Unduh sebagai video"
                                }
                              ]
                            }
                          ]
                        })
                      },
                      {
                        name: "cta_url",
                        buttonParamsJson: JSON.stringify({
                          display_text: "𝙳𝙴𝙽𝚉 𝙾𝙵𝙵𝙸𝙲𝙸𝙰𝙻",
                          url: "https://youtube.com/@denzstorex",
                          merchant_url: "https://youtube.com/@denzstorex"
                        })
                      }
                    ]
                  })
                })
              }
            }
          }, { userJid: sender, quoted: msg });

          await sock.relayMessage(sender, menuMessage.message, { messageId: menuMessage.key.id });
        }
      }

      else {
       await sock.sendMessage(sender, {
  react: {
    text: "❌", // proses...
    key: msg.key
  }
});
      }

    } catch (err) {
      console.error(err);
      await sock.sendMessage(sender, { text: '❌ Terjadi kesalahan saat memproses media.' });
    }

    return true;
  },

  handleButton: async (sock, msg, id) => {
    const sender = msg.key.remoteJid;

    try {
      if (id.startsWith('ytmp3_')) {
  await sock.sendMessage(sender, {
  react: {
    text: "⏳", // proses...
    key: msg.key
  }

});
        const link = id.replace('ytmp3_', '').replace(/_/g, ' ');
        const { data } = await axios.get(`https://api.vreden.my.id/api/ytmp3?url=${encodeURIComponent(link)}`);
        const audio = data?.result?.download?.url;

        if (!audio) {
          await sock.sendMessage(sender, { text: `❌ Gagal ambil audio dari ${link}` });
          return;
        }
await sock.sendMessage(sender, {
  react: {
    text: "✅", // proses...
    key: msg.key
  }
});
        await sock.sendMessage(sender, {
          audio: { url: audio },
          mimetype: 'audio/mpeg',
          ptt: true
        }, { quoted: msg });
      }

      else if (id.startsWith("ytmp4_")) {
  await sock.sendMessage(sender, {
  react: {
    text: "🕘", // proses...
    key: msg.key
  }
});
        const link = id.replace('ytmp4_', '').replace(/_/g, ' ');
        const { data } = await axios.get(`https://api.vreden.my.id/api/ytmp4?url=${encodeURIComponent(link)}`);

        if (data?.status === 200 && data.result?.download?.url) {
          const { title, image, duration, views, author } = data.result.metadata;
          const videoUrl = data.result.download.url;
await sock.sendMessage(sender, {
  react: {
    text: "✅", // proses...
    key: msg.key
  }
});
          const caption = `🎬 *${title}*\n📺 *Channel:* ${author.name}\n⏱️ *Durasi:* ${duration.timestamp}\n👁️ *Views:* ${views}\n📥 *Kualitas:* 360p`;

          await sock.sendMessage(sender, {
  video: { url: videoUrl}, // ganti dengan URL video sebenarnya
  caption: caption 
}, { quoted: msg });
        } else {
       await sock.sendMessage(sender, {
  react: {
    text: "❌", // proses...
    key: msg.key
  }
});
        }
      }

    } catch (err) {
      console.error('Error handleButton:', err);
      await sock.sendMessage(sender, { text: '❌ Terjadi kesalahan saat mengunduh media.' });
    }
  }
};