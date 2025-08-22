const { proto, generateWAMessageFromContent } = require('@whiskeysockets/baileys');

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
    },
    {
      title: "Instagram Views",
      description: "1000 Views – Instant – Rp2000",
      id: "suntik_instagram_views"
    }
  ],
  tiktok: [
    {
      title: "TikTok Like",
      description: "100 Like – 2 Menit – Rp1000",
      id: "suntik_tiktok_like"
    },
    {
      title: "TikTok Followers",
      description: "200 Followers – Instant – Rp2500",
      id: "suntik_tiktok_followers"
    },
    {
      title: "TikTok Views",
      description: "5000 Views – Instant – Rp3000",
      id: "suntik_tiktok_views"
    }
  ],
  youtube: [
    {
      title: "YouTube Like",
      description: "100 Like – Instant – Rp2000",
      id: "suntik_youtube_like"
    },
    {
      title: "YouTube Views",
      description: "1000 Views – 1 Jam – Rp2500",
      id: "suntik_youtube_views"
    },
    {
      title: "YouTube Subscribers",
      description: "100 Subs – Non Drop – Rp10000",
      id: "suntik_youtube_subs"
    }
  ]
};

module.exports = {
  handleButton: async (sock, msg, id) => {
    const sender = msg.key.remoteJid;

    if (id === 'layanan_suntik') {
      const kategoriSections = Object.keys(layanan).map(kategori => ({
        title: kategori.toUpperCase(),
        rows: layanan[kategori]
      }));

      const buttons = [
        {
          name: "single_select",
          buttonParamsJson: JSON.stringify({
            title: "Daftar Layanan Suntik",
            sections: kategoriSections
          })
        }
      ];

      const content = {
        viewOnceMessage: {
          message: {
            interactiveMessage: proto.Message.InteractiveMessage.create({
              body: { text: "Silakan pilih layanan suntik yang kamu butuhkan:" },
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

      return await sock.relayMessage(sender, msgContent.message, {
        messageId: msgContent.key.id
      });
    }

    // Jika ID layanan diklik
    if (id.startsWith("suntik_")) {
      const selected = id.replace("suntik_", "").replace(/_/g, " ");
      await sock.sendMessage(sender, {
        text: `✅ Kamu memilih layanan: *${selected}*\nSilakan lanjutkan dengan kirim ID Order atau pilih menu lain.`
      });
    }
  }
};