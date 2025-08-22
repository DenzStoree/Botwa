const { IgApiClient } = require('instagram-private-api');
const fs = require('fs');
const path = './data/akunfake.json';
const sessionDir = './data/sessions';
const delay = ms => new Promise(res => setTimeout(res, ms));

// Pastikan folder session ada
if (!fs.existsSync(sessionDir)) {
  fs.mkdirSync(sessionDir, { recursive: true });
}

module.exports = async (username, password) => {
  const ig = new IgApiClient();
  ig.state.generateDevice(username);

  const sessionFile = `${sessionDir}/${username}.json`;

  // 🟡 Coba load session lama
  if (fs.existsSync(sessionFile)) {
    try {
      const sessionRaw = fs.readFileSync(sessionFile, 'utf8');
      await ig.state.deserialize(JSON.parse(sessionRaw));
      return { success: true, ig, fromCache: true };
    } catch (err) {
      console.warn(`⚠️ Session untuk ${username} rusak. Hapus dan login ulang.`);
      fs.unlinkSync(sessionFile);
    }
  }

  // 🔄 Login manual jika session tidak ada / gagal
  try {
    await ig.simulate.preLoginFlow();
    await delay(1500);
    await ig.account.login(username, password);
    await delay(1000);
    await ig.simulate.postLoginFlow();

    // 💾 Simpan session
    const sessionState = await ig.state.serialize();
    fs.writeFileSync(sessionFile, JSON.stringify(sessionState, null, 2));

    // ✅ Tambahkan ke akunfake.json kalau belum ada
    let akunList = [];
    if (fs.existsSync(path)) {
      try {
        const raw = fs.readFileSync(path, 'utf8');
        akunList = raw.trim() ? JSON.parse(raw) : [];
      } catch (e) {
        akunList = [];
      }
    }

    const sudahAda = akunList.some(a => a.username === username);
    if (!sudahAda) {
      akunList.push({ username, password });
      fs.writeFileSync(path, JSON.stringify(akunList, null, 2));
    }

    return { success: true, ig, fromCache: false };
  } catch (err) {
    return {
      success: false,
      error: err.message || String(err)
    };
  }
};