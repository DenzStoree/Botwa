const prefix = "cpanel_";
const { generateWAMessageFromContent } = require('@whiskeysockets/baileys');
const pendingPanel = {};
const userPanel = {};
const owner = ['6283842155959@s.whatsapp.net','6283844281141@s.whatsapp.net']
const axios = require("axios"); // <== ini pengganti fetch

function getTextMessage(msg) {
  const m = msg.message;
  if (!m) return null;
  return m.conversation || m.extendedTextMessage?.text || m.imageMessage?.caption || m.videoMessage?.caption || m.buttonsResponseMessage?.selectedButtonId || m.listResponseMessage?.singleSelectReply?.selectedRowId || null;
}

module.exports = {
  handleButton: async (sock, msg, id) => {
    const sender = msg.key.remoteJid;
    userPanel[sender] = true;

    if (id === 'buat_panel') {
      pendingPanel[sender] = { step: 'ram' };
      const content = {
        viewOnceMessage: {
          message: {
            messageContextInfo: {},
            interactiveMessage: {
              body: { text: 'Pilih RAM yang ingin digunakan:' },
              footer: { text: 'Denz Storex - Panel Generator' },
              header: { title: '📦 Konfigurasi RAM', hasMediaAttachment: false },
              nativeFlowMessage: {
                buttons: [{
                  name: 'single_select',
                  buttonParamsJson: JSON.stringify({
                    title: 'Pilih RAM',
                    sections: [{
                      rows: [
                        { title: 'RAM 1GB', description: 'Kecil', id: prefix + 'ram_1024' },
                        { title: 'RAM 2GB', description: 'Sedang', id: prefix + 'ram_2048' },
                        { title: 'RAM 1GB', description: 'Besar', id: prefix + 'ram_1000' }
                      ]
                    }]
                  })
                }]
              }
            }
          }
        }
      };
      const msgContent = generateWAMessageFromContent(sender, content, { userJid: sender, quoted: msg });
      return await sock.relayMessage(sender, msgContent.message, { messageId: msgContent.key.id });
    }

    if (id.startsWith(prefix + 'ram_')) {
      const ram = id.split('_')[2];
      pendingPanel[sender] = { ...pendingPanel[sender], ram, step: 'disk' };
      const content = {
        viewOnceMessage: {
          message: {
            messageContextInfo: {},
            interactiveMessage: {
              body: { text: 'Pilih kapasitas DISK:' },
              footer: { text: 'Denz Storex - Panel Generator' },
              header: { title: '🗂️ Pilih Disk', hasMediaAttachment: false },
              nativeFlowMessage: {
                buttons: [{
                  name: 'single_select',
                  buttonParamsJson: JSON.stringify({
                    title: 'Pilih DISK',
                    sections: [{
                      rows: [
                        { title: 'Disk 5GB', description: 'Minimal', id: prefix + 'disk_5120' },
                        { title: 'Disk 10GB', description: 'Standard', id: prefix + 'disk_10240' },
                        { title: 'Disk 15GB', description: 'Besar', id: prefix + 'disk_1500' }
                      ]
                    }]
                  })
                }]
              }
            }
          }
        }
      };
      const msgContent = generateWAMessageFromContent(sender, content, { userJid: sender, quoted: msg });
      return await sock.relayMessage(sender, msgContent.message, { messageId: msgContent.key.id });
    }

    if (id.startsWith(prefix + 'disk_')) {
      const disk = id.split('_')[2];
      pendingPanel[sender] = { ...pendingPanel[sender], disk, step: 'cpu' };
      const content = {
        viewOnceMessage: {
          message: {
            messageContextInfo: {},
            interactiveMessage: {
              body: { text: 'Pilih alokasi CPU:' },
              footer: { text: 'Denz Storex - Panel Generator' },
              header: { title: '🧠 Pilih CPU', hasMediaAttachment: false },
              nativeFlowMessage: {
                buttons: [{
                  name: 'single_select',
                  buttonParamsJson: JSON.stringify({
                    title: 'Pilih CPU',
                    sections: [{
                      rows: [
                        { title: '25%', description: 'Ringan', id: prefix + 'cpu_25' },
                        { title: '50%', description: 'Menengah', id: prefix + 'cpu_50' },
                        { title: '100%', description: 'Penuh', id: prefix + 'cpu_100' }
                      ]
                    }]
                  })
                }]
              }
            }
          }
        }
      };
      const msgContent = generateWAMessageFromContent(sender, content, { userJid: sender, quoted: msg });
      return await sock.relayMessage(sender, msgContent.message, { messageId: msgContent.key.id });
    }

    if (id.startsWith(prefix + 'cpu_')) {
      const cpu = id.split('_')[2];
      pendingPanel[sender] = { ...pendingPanel[sender], cpu, step: 'username' };
      return await sock.sendMessage(sender, { text: '🧑 Masukkan username panel:' });
    }
  },

  handleText: async (sock, msg) => {
    const sender = msg.key.remoteJid;
    const text = getTextMessage(msg);
    if (!text) return false;
    if (!userPanel[sender]) return false;

    const session = pendingPanel[sender];
    if (!session || !session.step) return;

    if (session.step === 'username') {
      if (!text || text.trim().length < 3)
        return sock.sendMessage(sender, { text: '❌ Username tidak valid. Masukkan minimal 3 karakter:' });

      session.username = text.trim();
      session.step = 'password';
      return sock.sendMessage(sender, { text: '🔒 Masukkan password panel:' });
    }

    if (session.step === 'password') {
      if (!text || text.trim().length < 3)
        return sock.sendMessage(sender, { text: '❌ Password tidak valid. Masukkan minimal 3 karakter:' });
      session.password = text.trim();
        session.step = 'tujuan'
        return sock.sendMessage(sender, { text: '🚀 Masukkan no target:' });
}
if (session.step === 'tujuan') {
        session.tujuan = text.replace(/\D+/g, '') + "@s.whatsapp.net"
        delete userPanel[sender];
if (!owner.includes(sender)) {
  return await sock.sendMessage(sender, {
     text: `
💌 Note : khusus bang denz 🤪`,
    quoted: msg
  });}
      const { ram, disk, cpu, username, password, tujuan } = session;
      const domain = "https://denzoffcprivatpanel.digital-server.web.id";
      const apikey = "ptla_qnrf4Zi2UL0uonNyv6WRmQ9nJFYcwAIqHNSecjQntze";
      const email = username + "@denz.com";
      const name = username;
      const loc = "1";
      const egg = "15";

      try {
        const res1 = await axios.post(`${domain}/api/application/users`, {
          email,
          username,
          first_name: name,
          last_name: "Server",
          language: "en",
          password
        }, {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: "Bearer " + apikey
          }
        });

        const userData = res1.data;
        if (userData.errors)
          return sock.sendMessage(sender, { text: `❌ Gagal membuat user:\n${userData.errors[0].detail}` });

        const usr_id = userData.attributes.id;

        const res2 = await axios.get(`${domain}/api/application/nests/5/eggs/${egg}`, {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: "Bearer " + apikey
          }
        });

        const eggData = res2.data;
        const startup_cmd = eggData.attributes.startup;

        const res3 = await axios.post(`${domain}/api/application/servers`, {
          name,
          description: tujuan,
          user: usr_id,
          egg: parseInt(egg),
          docker_image: "ghcr.io/parkervcp/yolks:nodejs_18",
          startup: startup_cmd,
          environment: {
            INST: "npm",
            USER_UPLOAD: "0",
            AUTO_UPDATE: "0",
            CMD_RUN: "npm start"
          },
          limits: {
            memory: parseInt(ram),
            swap: 0,
            disk: parseInt(disk),
            io: 500,
            cpu: parseInt(cpu)
          },
          feature_limits: {
            databases: 5,
            backups: 5,
            allocations: 5
          },
          deploy: {
            locations: [parseInt(loc)],
            dedicated_ip: false,
            port_range: []
          }
        }, {
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: "Bearer " + apikey
          }
        });

        const result = res3.data;
        const teks = `*✅ PANEL BERHASIL DIBUAT*
terimakasih telah melakukan pembelian panel kami, semoga nyaman dan di gunakan dengan bijak ☕

note ; 
Garansi 10 hari, simpan bukti pembelian.
        `;

        const content = {
          viewOnceMessage: {
            message: {
              messageContextInfo: {},
              interactiveMessage: {
                body: { text: teks },
                footer: { text: "Denz Storex - Panel Generator" },
                header: { title: "🎉 Panel Telah Dibuat", hasMediaAttachment: false },
                nativeFlowMessage: {
                  buttons: [
                    {
                      name: "cta_copy",
                      buttonParamsJson: JSON.stringify({
                        display_text: "Copy Username",
                        id: "copy_user",
                        copy_code: username
                      })
                    },
                    {
                      name: "cta_copy",
                      buttonParamsJson: JSON.stringify({
                        display_text: "Copy Password",
                        id: "copy_pass",
                        copy_code: password
                      })
                    },
                    {
                      name: "cta_url",
                      buttonParamsJson: JSON.stringify({
                        display_text: "🌐 Login Panel",
                        url: domain,
                        merchant_url: domain
                      })
                    }
                  ]
                }
              }
            }
          }
        };

        const msgContent = generateWAMessageFromContent(sender, content, {
          userJid: tujuan,
          quoted: msg
        });
await sock.sendMessage(sender, {
  react: {
    text: "🚀", // proses...
    key: msg.key
  }
});
        await sock.relayMessage(tujuan, msgContent.message, { messageId: msgContent.key.id });
await sock.sendMessage(sender, {
  react: {
    text: "✅", // proses...
    key: msg.key
  }
});
      } catch (err) {
        await sock.sendMessage(sender, { text: `❌ Terjadi error saat membuat panel.\n${err.message}` });
      }

      delete pendingPanel[sender];
    }
  }
};