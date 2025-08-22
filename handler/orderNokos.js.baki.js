const { proto, generateWAMessageFromContent } = require('@whiskeysockets/baileys');
const axios = require('axios');

const apikeynokos = 'DgXN8EhdGQHbJ3OyC1nowTiF7IWAuc';

module.exports = {
  handleMenu: async (sock, msg) => {
    return await module.exports.handleButton(sock, msg, 'order_nokos');
  },

  handleButton: async (sock, msg, id) => {
    const sender = msg.key.remoteJid;
    const m = { reply: (text) => sock.sendMessage(sender, { text }, { quoted: msg }) };

    // [1] MAIN ORDER MENU - COUNTRY SELECTION (simplified button list)
    if (id === 'order_nokos') {
      try {
        const res = await axios.get(`https://virtusim.com/api/v2/json.php?api_key=${apikeynokos}&action=list_country`);
        const countries = res.data.data;

        // Simplified country list with buttons
        const buttons = countries.map(country => ({
          buttonId: `negara_${country.country_name}`,
          buttonText: { displayText: country.country_name },
          type: 1
        }));

        await sock.sendMessage(sender, {
          text: '📱 *PILIH NEGARA NOKOS*\nSilakan pilih negara:',
          footer: 'Denz Kroco Store',
          buttons: buttons,
          headerType: 1
        }, { quoted: msg });

      } catch (err) {
        console.error('Gagal ambil negara:', err);
        await m.reply('Gagal mengambil data negara.');
      }
      return;
    }

    // [2] OPERATOR SELECTION (using buttons)
    if (id.startsWith('negara_')) {
      const countryName = id.replace('negara_', '');

      try {
        // Get services for the country
        const serviceRes = await axios.get(`https://virtusim.com/api/json.php?api_key=${apikeynokos}&action=services&country=${encodeURIComponent(countryName)}`);
        if (!serviceRes.data.status || !serviceRes.data.data.length) {
          return await m.reply('Tidak ada layanan tersedia untuk negara ini.');
        }

        // Get operators for the country
        const operatorRes = await axios.get(`https://virtusim.com/api/v2/json.php?api_key=${apikeynokos}&action=list_operator&country=${encodeURIComponent(countryName)}`);
        const operators = operatorRes.data.data;
        if (!operators || operators.length === 0) {
          return await m.reply('Tidak ada operator tersedia untuk negara ini.');
        }

        // Create operator buttons
        const operatorButtons = operators.map(op => ({
          buttonId: `operator_${op.replace(/\s+/g, '_')}_${countryName}_${serviceRes.data.data[0].id}`,
          buttonText: { displayText: op },
          type: 1
        }));

        await sock.sendMessage(sender, {
          text: `📶 *PILIH OPERATOR*\nUntuk negara: ${countryName}\nSilakan pilih operator:`,
          footer: 'Denz Kroco Store',
          buttons: operatorButtons,
          headerType: 1
        }, { quoted: msg });

      } catch (err) {
        console.error('Gagal ambil data:', err);
        await m.reply('Gagal mengambil data operator.');
      }
      return;
    }

    // [3] PROCESS ORDER AFTER OPERATOR SELECTION
    if (id.startsWith('operator_')) {
      const parts = id.split('_');
      const operator = parts[1].replace(/_/g, ' ');
      const countryName = parts[2];
      const serviceId = parts[3];

      try {
        const orderUrl = `https://virtusim.com/api/json.php?api_key=${apikeynokos}&action=order&service=${serviceId}&operator=${encodeURIComponent(operator)}`;
        const orderRes = await axios.get(orderUrl);
        
        if (orderRes.data.status) {
          await m.reply(`✅ *Order Berhasil!*\n\n📞 Nomor: ${orderRes.data.data.number}\n📶 Operator: ${orderRes.data.data.operator}\n🛒 Layanan: ${orderRes.data.data.service_name}`);
        } else {
          await m.reply(`❌ Order Gagal!\n${orderRes.data.data.msg || 'Tidak ada pesan error'}`);
        }
      } catch (error) {
        console.error('Gagal proses order:', error);
        await m.reply('Terjadi error saat memproses order.');
      }
      return;
    }

    await m.reply('Perintah tidak dikenali.');
  }
};