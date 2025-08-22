const { generateWAMessageFromContent, proto } = require("@whiskeysockets/baileys");
const { nokosMenuSections, suntikMenuSections } = require('./button/buttonDate');
const { createSingleSelectButton } = require('./button/buttonData');
const textmen = require('./button/textMenu');
const downloader = require('./downloader');
const chalk = require("chalk");
const fs = require("fs");

const menut = `┏━━ 𝗜𝗡𝗙𝗢 𝗠𝗘𝗡𝗨 ━⊜

 ∘ 🤖 𝗡𝗔𝗠𝗘 𝗕𝗢𝗧: *𝙼𝚄𝚁𝚂𝚄𝙽*
 ∘ 👤 𝗔𝗨𝗧𝗛𝗢𝗥 𝙳𝙴𝙽𝚉 𝙾𝙵𝙲
 ∘ ⏲️ 𝗩𝗘𝗥𝗦𝗜𝗢𝗡  1.0.1

┗━━━━━━━━━━━━━━\n`;

module.exports = {
  handleMenu: async (sock, msg) => {
    const sender = msg.key.remoteJid;
    const teknya = textmen.menu.teksnya;

    const menuMessage = generateWAMessageFromContent(sender, {
      viewOnceMessage: {
        message: {
          interactiveMessage: proto.Message.InteractiveMessage.create({
            body: { text: teknya },
            footer: { text: "𝙰𝙻𝙻 𝙼𝙴𝙽𝚄" },
            header: {
              title: "𝚂𝙲𝚁𝙸𝙿𝚃 𝙱𝙾𝚃 𝙱𝚈 𝙳𝙴𝙽𝚉",
              hasMediaAttachment: false,
            },
            nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.create({
              buttons: [
                {
                  name: "single_select",
                  buttonParamsJson: JSON.stringify({
                    title: "𝙳𝙴𝙽𝚉 𝙺𝚁𝙾𝙲𝙾 𝙱𝙾𝚃",
                    sections: [
                      {
                        title: "𝙰𝙻𝙻 𝙼𝙴𝙽𝚄",
                        rows: [
                          {
                            id: "menu1",
                            title: "𝙼𝙴𝙽𝚄 𝙽𝙾𝙺𝙾𝚂",
                            description: "🎖️ Menu Nokos via API"
                          },
                          {
                            id: "order_fayupedia",
                            title: "𝙼𝙴𝙽𝚄 𝚂𝚄𝙽𝚃𝙸𝙺 𝚂𝙾𝚂𝙼𝙴𝙳 𝙿𝚁𝙴𝙼𝙸𝚄𝙼",
                            description: "🥇 Suntik Sosm𝚎𝚍"
                          },
                          {
                            id: "buat_panel",
                            title: "PANEL PTERODACTYL",
                            description: "🥈 Suntik Sosmed versi 2"
                          },
{
   id: "dl_",
  title: "𝙳𝙾𝚆𝙽𝙻𝙾𝙰𝙳𝙴𝚁 𝙾𝚃𝙾𝙼𝙰𝚃𝙸𝚂",
 description: "auto download video/foto"
                          },
                        ]
                      },
                      {
                        title: "𝙲𝙾𝙽𝚃𝙰𝙲𝚃 𝙾𝚆𝙽𝙴𝚁 🎉",
                        rows: [
                          {
                            id: "owner",
                            title: "𝙱𝙰𝙽𝙶 𝙳𝙴𝙽𝚉",
                            description: "Contact owner bot"
                          },
                          {
                            id: "toko",
                            title: "𝙰𝙻𝙻 𝙺𝙴𝙱𝚄𝚃𝚄𝙷𝙰𝙽 𝚂𝚃𝙾𝚁𝙴",
                            description: "🛍️ Store dan kebutuhan hosting VIP"
                          }
                        ]
                      }
                    ]
                  })
                },
                {
                  name: "cta_url",
                  buttonParamsJson: JSON.stringify({
                    display_text: "𝚂𝚄𝙱𝚂𝙲𝚁𝙸𝙱𝙴",
                    url: "https://youtube.com/@denzstorex",
                    merchant_url: "https://youtube.com/@denzstorex"
                  })
                },
                {
                  name: "cta_url",
                  buttonParamsJson: JSON.stringify({
                    display_text: "𝚆𝙷𝙰𝚃𝚂𝙰𝙿𝙿",
                    url: "https://whatsapp.com/channel/0029VagTCBr1iUxQVNZbMA3I",
                    merchant_url: "https://whatsapp.com/channel/0029VagTCBr1iUxQVNZbMA3I"
                  })
                }/*,
                {
            name: "cta_copy",
            buttonParamsJson: JSON.stringify({
              display_text: "Next update",
              id: "copy_nomor",
              copy_code: `Hallo pengguna script 
fitur yg akan datang
suntik gratis
login akun limit 10`
            })}*/
              ]
            })
          })
        }
      }
    }, { userJid: sender, quoted: msg });

    await sock.relayMessage(sender, menuMessage.message, { messageId: menuMessage.key.id });
  },

  handleButton: async (sock, msg, id) => {
    const sender = msg.key.remoteJid;
    console.log(chalk.blueBright(`[BUTTON] Dipilih: ${id}`));

    switch (id) {
      case "menu1": { // Menu Nokos
        const content = {
          viewOnceMessage: {
            message: {
              interactiveMessage: proto.Message.InteractiveMessage.create({
                body: { text: menut + textmen.menu.teksha },
                footer: { text: "Denz Bot" },
                header: {
                  title: "NOKOS SERVICE 🌐",
                  hasMediaAttachment: false
                },
                nativeFlowMessage: createSingleSelectButton("𝙿𝙸𝙻𝙸𝙷 𝙼𝙴𝙽𝚄", nokosMenuSections)
              })
            }
          }
        };
        const menuMsg = generateWAMessageFromContent(sender, content, { userJid: sender, quoted: msg });
        await sock.relayMessage(sender, menuMsg.message, { messageId: menuMsg.key.id });
        break;
      }

      case "menu2": { // Menu Suntik Sosmed v1
        const content = {
          viewOnceMessage: {
            message: {
              interactiveMessage: proto.Message.InteractiveMessage.create({
                body: { text: menut + textmen.menu.teksna },
                footer: { text: "Denz Bot" },
                header: {
                  title: "𝙼𝙴𝙽𝚄 𝚂𝚄𝙽𝚃𝙸𝙺 𝚂𝙾𝚂𝙼𝙴𝙳 🌐",
                  hasMediaAttachment: false
                },
                nativeFlowMessage: createSingleSelectButton("𝙰𝙻𝙻 𝙼𝙴𝙽𝚄", suntikMenuSections)
              })
            }
          }
        };
        const menuMsg = generateWAMessageFromContent(sender, content, { userJid: sender, quoted: msg });
        await sock.relayMessage(sender, menuMsg.message, { messageId: menuMsg.key.id });
        break;
      }

      case "download_link": { // Menu Suntik Sosmed v2 (download)
        await downloader.askForLink(sock, msg);
        break;
      }

      case "owner": { // Info owner
        const buttons = [
          {
            name: "cta_url",
            buttonParamsJson: JSON.stringify({
              display_text: "YouTube Denz",
              url: "https://youtube.com/@denzofc",
              merchant_url: "https://youtube.com/@denzofc"
            })
          },
          {
            name: "cta_copy",
            buttonParamsJson: JSON.stringify({
              display_text: "Copy Nomor",
              id: "copy_nomor",
              copy_code: `𝙸𝙽𝙸 𝙰𝙳𝙰𝙻𝙰𝙷 𝙽𝙾𝙾𝚆𝙽 𝙳𝙴𝙽𝚉 
𝙽𝙾 : 628123456789`
            })
          }
        ];

        const content = {
          viewOnceMessage: {
            message: {
              interactiveMessage: proto.Message.InteractiveMessage.create({
                body: proto.Message.InteractiveMessage.Body.create({
                  text: "Ini info owner bot"
                }),
                footer: proto.Message.InteractiveMessage.Footer.create({
                  text: "Denz Bot"
                }),
                header: proto.Message.InteractiveMessage.Header.create({
                  title: "OWNER BOT",
                  hasMediaAttachment: false
                }),
                nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.create({
                  buttons
                })
              })
            }
          }
        };

        const msgContent = generateWAMessageFromContent(sender, content, { userJid: sender, quoted: msg });
        await sock.relayMessage(sender, msgContent.message, { messageId: msgContent.key.id });
        break;
      }

      default: {
        await sock.sendMessage(sender, { text: `⚠️ Maaf, fitur dengan id *${id}* belum tersedia.` });
        break;
      }
    }
  }
};

// Auto reload file saat ada perubahan (Hot reload sederhana)
let file = require.resolve(__filename);
fs.watchFile(file, () => {
  fs.unwatchFile(file);
  console.log(chalk.redBright(`File ${__filename} telah diperbarui!`));
  delete require.cache[file];
  require(file);
});