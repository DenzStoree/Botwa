const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  proto,
  generateWAMessageFromContent
} = require('@whiskeysockets/baileys');
const { Boom } = require('@hapi/boom');
const Pino = require('pino');
const QRCode = require('qrcode-terminal');
const handler = require('./handler');

const ownerNumber = "62856033289956@s.whatsapp.net";
let isUpdating = false;

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('denz');

  const sock = makeWASocket({
    auth: state,
    logger: Pino({ level: 'silent' })
  });

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      QRCode.generate(qr, { small: true }); // ✅ Tampilkan QR ke terminal
    }

    if (connection === 'open') {
      console.clear();
      console.log("╭────────────────────────────────────────╮");
      console.log("│ 🤖 Bot aktif dan siap melayani Anda! │");
      console.log("╰────────────────────────────────────────╯");

      const content = generateWAMessageFromContent(ownerNumber, {
        viewOnceMessage: {
          message: {
            interactiveMessage: proto.Message.InteractiveMessage.create({
              body: { text: "Bot aktif di nomor ini!" },
              footer: { text: "Denz Kroco Store" },
              header: { title: "STATUS BOT", hasMediaAttachment: false },
              nativeFlowMessage: {
                buttons: [
                  {
                    name: "quick_reply",
                    buttonParamsJson: JSON.stringify({
                      display_text: "Update Bot",
                      id: "update_bot"
                    })
                  }
                ]
              }
            })
          }
        }
      }, { userJid: ownerNumber });

      await sock.sendMessage(ownerNumber, { text: '✅ Bot siap digunakan!' });
      await sock.relayMessage(ownerNumber, content.message, { messageId: content.key.id });
      isUpdating = false;
    }

    if (connection === 'close') {
      const reason = new Boom(lastDisconnect?.error)?.output?.statusCode;
      console.clear();
      console.log("⛔ Koneksi terputus:", reason);

      if (reason !== DisconnectReason.loggedOut) {
        console.log("🔁 Menyambung ulang...");
        startBot();
      } else {
        console.log("📴 Logout terdeteksi. Hapus session dan scan ulang.");
      }
    }
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    const msg = messages[0];
    if (!msg.message || msg.key.fromMe) return;

    const text =
      msg.message?.conversation ||
      msg.message?.extendedTextMessage?.text ||
      msg.message?.buttonsResponseMessage?.selectedDisplayText ||
      msg.message?.listResponseMessage?.title ||
      msg.message?.interactiveResponseMessage?.buttonReply?.displayText ||
      "";

    const from = msg.key.remoteJid;

    if (msg.message?.interactiveResponseMessage?.buttonReply?.id === "update_bot") {
      if (from === ownerNumber && !isUpdating) {
        isUpdating = true;
        await sock.sendMessage(from, { text: "♻️ Update sedang diproses..." });
        return restartBot();
      }
    }

    if (text.toLowerCase() === "update" && from === ownerNumber && !isUpdating) {
      isUpdating = true;
      await sock.sendMessage(from, { text: "♻️ Update dimulai..." });
      return restartBot();
    }

    await handler(sock, msg);
  });

  sock.ev.on('messages.update', updates => {
    for (const update of updates) {
      if (update.error) {
        console.log('❗ Gagal decrypt pesan:', update.error.message);
      }
    }
  });
}

function restartBot() {
  console.log("♻️ Bot akan restart...");
  setTimeout(() => process.exit(), 2000);
}

startBot();;