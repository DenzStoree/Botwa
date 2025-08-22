const { proto, generateWAMessageFromContent } = require("@whiskeysockets/baileys"); const axios = require("axios");
const owner = ['6283842155959@s.whatsapp.net','6285861398259@s.whatsapp.net']
const API_ID = "20938"; // Ganti dengan ID asli 
const API_KEY = "abcfg_xfcdq-og9k7n-lhlw8w-9ragge-frmllq"; // Ganti dengan KEY asli
const userSuntik = {};
let layananCache = []; const dataUser = {};

module.exports = { handleMenu: async (sock, msg) => { return await module.exports.handleButton(sock, msg, "order_fayupedia"); },

handleButton: async (sock, msg, id) => { const sender = msg.key.remoteJid;
userSuntik[sender] = true;
if (id === "order_fayupedia") {
  try {
    const res = await axios.post("https://www.fayupedia.id/api/services", {
      api_id: API_ID,
      api_key: API_KEY
    });

    if (!res.data.status) throw new Error(res.data.msg);

    layananCache = res.data.services;

    const platforms = [
      ...new Set(layananCache.map((item) => item.category.split(" ")[0]))
    ];

    const sections = [
      {
        title: "Pilih Platform",
        rows: platforms.map((p) => ({
          title: p,
          id: `pilih_platform_${p}`
        }))
      }
    ];

    const buttons = [
      {
        name: "single_select",
        buttonParamsJson: JSON.stringify({
          title: "Order Sosmed - Pilih Platform",
          sections
        })
      }
    ];

    const content = {
      viewOnceMessage: {
        message: {
          interactiveMessage: proto.Message.InteractiveMessage.create({
            body: { text: "Silakan pilih platform yang ingin kamu gunakan:" },
            footer: { text: "DENZ OFFC" },
            header: { title: "ORDER SOSMED", hasMediaAttachment: false },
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
  } catch (e) {
    console.error(e);
    return await sock.sendMessage(sender, { text: "Gagal ambil data layanan." });
  }
}

if (id.startsWith("pilih_platform_")) {
  const platform = id.replace("pilih_platform_", "");
  const filteredKategori = [
    ...new Set(
      layananCache
        .filter((s) => s.category.startsWith(platform))
        .map((s) => s.category)
    )
  ];

  dataUser[sender] = { platform };

  const sections = [
    {
      title: "Pilih Kategori",
      rows: filteredKategori.map((k) => ({
        title: k,
        id: `pilih_kategori_${k}`
      }))
    }
  ];

  const buttons = [
    {
      name: "single_select",
      buttonParamsJson: JSON.stringify({
        title: "Order Sosmed - Pilih Kategori",
        sections
      })
    }
  ];

  const content = {
    viewOnceMessage: {
      message: {
        interactiveMessage: proto.Message.InteractiveMessage.create({
          body: { text: "Silakan pilih kategori layanan:" },
          footer: { text: "DENZ OFFC" },
          header: { title: "PILIH KATEGORI", hasMediaAttachment: false },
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

if (id.startsWith("pilih_kategori_")) {
  const kategori = id.replace("pilih_kategori_", "");
  dataUser[sender].kategori = kategori;

  const layanan = layananCache.filter((s) => s.category === kategori);

  const sections = [
    {
      title: "Pilih Layanan",
      rows: layanan.map((l) => ({
        title: l.name,
        description: `Rp${l.price} | Min: ${l.min} - Max: ${l.max}`,
        id: `pilih_layanan_${l.id}`
      }))
    }
  ];

  const buttons = [
    {
      name: "single_select",
      buttonParamsJson: JSON.stringify({
        title: "Order Sosmed - Pilih Layanan",
        sections
      })
    }
  ];

  const content = {
    viewOnceMessage: {
      message: {
        interactiveMessage: proto.Message.InteractiveMessage.create({
          body: { text: "Silakan pilih layanan yang kamu inginkan:" },
          footer: { text: "DENZ SOSMED" },
          header: { title: "PILIH LAYANAN", hasMediaAttachment: false },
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

if (id.startsWith("pilih_layanan_")) {
  const layananId = parseInt(id.replace("pilih_layanan_", ""));
  dataUser[sender].service = layananId;

  const jumlahOptions = [100,500, 1000, 10000, 100000];
  const sections = [
    {
      title: "Pilih Jumlah Pesanan",
      rows: jumlahOptions.map((jumlah) => ({
        title: `${jumlah}`,
        id: `jumlah_${jumlah}`
      }))
    }
  ];

  const buttons = [
    {
      name: "single_select",
      buttonParamsJson: JSON.stringify({
        title: "Order Sosmed - Pilih Jumlah",
        sections
      })
    }
  ];

  const content = {
    viewOnceMessage: {
      message: {
        interactiveMessage: proto.Message.InteractiveMessage.create({
          body: { text: "Silakan pilih jumlah pesanan yang kamu inginkan:" },
          footer: { text: "DENZ OFFC" },
          header: { title: "JUMLAH PESANAN", hasMediaAttachment: false },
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

if (id.startsWith("jumlah_")) {
  const jumlah = parseInt(id.replace("jumlah_", ""));
  if (!jumlah || jumlah <= 0) return;
  dataUser[sender].jumlah = jumlah;
  dataUser[sender].step = "input_target"; // <- Tambahkan ini!
  return await sock.sendMessage(sender, { text: "Masukkan target (username/link):" });
}

if (id.startsWith("cek_status_")) {
  const orderId = id.replace("cek_status_", "");
    try {
      const res = await axios.post('https://www.fayupedia.id/api/status', {
        api_id: API_ID,
      api_key: API_KEY,
        id: orderId
      });

      const data = res.data;
      if (data.status && data.order_id) {
        const text = `📦 *Status Pesanan*\n\n` +
          `🆔 Order ID: *${data.order_id}*\n` +
          `📌 Status: *${data.order_status.toUpperCase()}*\n` +
          `💰 Biaya: *Rp${data.charge}*\n` +
          `🚀 Start Count: *${data.start_count}*\n` +
          `📉 Remains: *${data.remains}*`;

        await sock.sendMessage(sender, { text }, { quoted: msg });
      } else {
        await sock.sendMessage(sender, { text: `⚠️ Pesanan tidak ditemukan.` }, { quoted: msg });
      }
  } catch (err) {
    return await sock.sendMessage(sender, { text: "❌ Gagal cek status." });
  }
}

},

handleText: async (sock, msg) => { const sender = msg.key.remoteJid; const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text;
if (!text) return false;
if (!userSuntik[sender]) return false;
delete userSuntik[sender];
const userData = dataUser[sender];
if (!userData) return; // Tidak sedang dalam sesi order
 if (userData.step === "input_target") {
  userData.target = text;
if (!owner.includes(sender)) {
  return await sock.sendMessage(sender, {
     text: `✅ *Data orderan*
🆔 ID Pesanan: *#BATAL_ORDER*
📦 Service ID: ${userData.service}
🎯 Target: ${userData.target}
📊 Jumlah: ${userData.jumlah}
💌 Note : khusus bang denz 🤪`,
    quoted: msg
  });
}
  try {
    const orderRes = await axios.post("https://www.fayupedia.id/api/order", {
      api_id: API_ID,
      api_key: API_KEY,
      service: userData.service,
      quantity: userData.jumlah,
      target: userData.target
    });

    if (orderRes.data.status) {
     const content = {
  viewOnceMessage: {
    message: {
      messageContextInfo: {},
      interactiveMessage: {
        body: {
          text: `✅ *Order Berhasil!*

🆔 ID Pesanan: ${orderRes.data.order}
📦 Service ID: ${userData.service}
🎯 Target: ${userData.target}
📊 Jumlah: ${userData.jumlah}`
        },
        footer: { text: "klik tombol di bawah untuk mengecek status" },
        header: {
          title: "📋 Info Order",
          hasMediaAttachment: false
        },
        nativeFlowMessage: {
          buttons: [
            {
              name: "single_select",
              buttonParamsJson: JSON.stringify({
                title: "cek status",
                sections: [
                  {
                    title: "CEK STATUS",
                    rows: [
                      {
                        header: "📋 klik intuk mengecek status",
                        title: "cek status order",
                        id: `cek_status_${orderRes.data.order}`
                      },
                      {
                        header: "🔍 hub owner",
                        title: "ada masalah? hub owner!!",
                        id: `owner`
                      }
                    ]
                  }
                ]
              })
            }
          ]
        }
      }
    }
  }
};

const msgContent = generateWAMessageFromContent(sender, content, {
  userJid: sender,
  quoted: msg
});
await sock.relayMessage(sender, msgContent.message, { messageId: msgContent.key.id });
      /*const content = {
  viewOnceMessage: {
    message: {
      messageContextInfo: {},
      interactiveMessage: {
        body: {
          text: `✅ *Order Berhasil!*

🆔 ID Pesanan: ${orderRes.data.order}
📦 Service ID: ${userData.service}
🎯 Target: ${userData.target}
📊 Jumlah: ${userData.jumlah}`
        },
        footer: { text: "Klik tombol di bawah untuk salin ID pesanan." },
        header: {
          title: "📋 Info Order",
          hasMediaAttachment: false
        },
        nativeFlowMessage: {
          buttons: [
            {
              name: "cta_copy",
              buttonParamsJson: JSON.stringify({
                display_text: "📋 Salin ID Pesanan",
                id: "copy_order_id",
                copy_code: orderRes.data.order
              })
            }
          ]
        }
      }
    }
  }
};

const msgContent = generateWAMessageFromContent(sender, content, {
  userJid: sender,
  quoted: msg
});
await sock.relayMessage(sender, msgContent.message, { messageId: msgContent.key.id });*/
} else {
    await sock.sendMessage(sender, {
  text: `❌ Gagal Order: ${orderRes.data.msg}`
});}
delete dataUser[sender];
  } catch (err) {
    console.error(err);
    await sock.sendMessage(sender, { text: "❌ Terjadi kesalahan saat melakukan order." });
    delete dataUser[sender];
  }
}

} };

