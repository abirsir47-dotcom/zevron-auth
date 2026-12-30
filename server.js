const express = require('express');
const app = express();
app.use(express.json());

// ================= ZEVRON KEY DATABASE =================
// এখানে আপনার কী-গুলো যোগ করুন
const KEYS = {
  "ZEV-ROOT-V1":    { active: true, plan: "ZEVRON ROOT V1", expiry: 0 },
  "ZEV-TEST-1234":  { active: true, plan: "ZEVRON VIP",     expiry: 0 },
  "ZEVRONX6600":    { active: true, plan: "ZEVRON PRO",     expiry: 0 }
};

// ================= AUTH ENDPOINT =================
app.post('/api/v1/auth', (req, res) => {
  const { key, hwid } = req.body || {};

  // কী খালি হলে
  if (!key || !key.trim()) {
    return res.json({ ok: false, message: "Digite uma key ZEVRON" });
  }

  // কী uppercase + space remove
  const k = key.trim().toUpperCase().replace(/\s+/g, "");
  const data = KEYS[k];

  // কী না থাকলে
  if (!data) {
    return res.json({ ok: false, message: "Key ZEVRON invalida" });
  }

  // কী disabled হলে
  if (!data.active) {
    return res.json({ ok: false, message: "Key ZEVRON disabled" });
  }

  // Expiry চেক
  const now = Date.now();
  const expiry = data.expiry || 0;
  if (expiry > 0 && expiry < now) {
    return res.json({ ok: false, message: "Key ZEVRON expired" });
  }

  // HWID চেক (যদি সেট থাকে)
  if (data.hwid && hwid && data.hwid !== hwid) {
    return res.json({ ok: false, message: "Dispositivo ZEVRON invalido" });
  }

  // সফল
  const daysLeft = expiry > 0 ? Math.ceil((expiry - now) / 86400000) : 30;
  return res.json({
    ok: true,
    plan: data.plan || "ZEVRON VIP",
    days_left: daysLeft,
    message: "ZEVRON OK"
  });
});

// ================= HEALTH CHECK =================
app.get('/', (req, res) => res.send("ZEVRON Auth Server Running ✅"));

// ================= START =================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("ZEVRON Server running on " + PORT));