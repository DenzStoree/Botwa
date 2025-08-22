const downloader = require('./downloader');

module.exports.handleMenu = async (sock, msg) => {
  const sender = msg.key.remoteJid;

  await sock.sendMessage(sender, {
    text: 'Pilih fitur:',
    buttons: [
      { buttonId: 'download_link', buttonText: { displayText: 'Downloader' }, type: 1 }
    ],
    footer: 'Bot Menu',
    headerType: 1
  });
};

module.exports.handleButton = async (sock, msg, id) => {
  if (id === 'download_link') {
    return await downloader.askForLink(sock, msg);
  }
};
 /* await sock.sendMessage(msg.key.remoteJid, {
  groupInvite: { 
    subject: "Grup Denz Official", // Nama grup yang ditampilkan
    jid: "120363331849019826@g.us",      // Ganti dengan JID grup asli
    text: "HALLO BANG.",
    inviteCode: "HDP2ikTbf8IKbjlhyM89en", // Kode dari link
    inviteExpiration: 86400 * 3,    // Berlaku 3 hari
  } 
}, { quoted: msg });*/