import { assetsStore, recordsStore, json, id, dataUrlToBuffer, makeQr } from "./_shared.js";

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const body = await req.json();
    if (!body.affiliate || !body.primaryContact?.fullName || !body.primaryContact?.email || !Array.isArray(body.delegates) || !body.delegates.length) {
      return json({ error: "Required registration information is missing." }, 400);
    }

    const records = recordsStore();
    const assets = assetsStore();
    const index = (await records.get("delegates-index", { type: "json" })) || [];
    const created = [];

    for (const delegate of body.delegates) {
      if (!delegate.fullName || !delegate.email || !delegate.mobile || !delegate.shirtJacketSize || !delegate.headshot?.dataUrl) {
        return json({ error: "A delegate is missing required information." }, 400);
      }

      const delegateId = id("DEL");
      const badgeId = id("BADGE");
      const delegateQrValue = `FEDUSA Delegate: ${delegate.fullName} | Badge ID: ${badgeId}`;
      const votingQrValue = delegate.votingMember === "Yes" ? `FEDUSA Voting Member: ${delegate.fullName} | Voting ID: ${id("VOTE")} | Delegate ID: ${delegateId}` : null;
      const upload = dataUrlToBuffer(delegate.headshot.dataUrl);
      if (!["image/jpeg","image/png","image/webp"].includes(upload.mime)) return json({ error: "Unsupported headshot format." }, 400);
      if (upload.buffer.length > 4 * 1024 * 1024) return json({ error: "A headshot exceeds the 4 MB limit." }, 400);

      const extension = upload.mime === "image/png" ? "png" : upload.mime === "image/webp" ? "webp" : "jpg";
      const headshotKey = `headshots/${delegateId}.${extension}`;
      const badgeQrKey = `qrcodes/${delegateId}-badge.png`;
      const votingQrKey = votingQrValue ? `qrcodes/${delegateId}-voting.png` : null;

      await assets.set(headshotKey, upload.buffer, { metadata: { contentType: upload.mime } });
      await assets.set(badgeQrKey, await makeQr(delegateQrValue), { metadata: { contentType: "image/png" } });
      if (votingQrKey) await assets.set(votingQrKey, await makeQr(votingQrValue), { metadata: { contentType: "image/png" } });

      const row = {
        delegateId, badgeId, createdAt: new Date().toISOString(),
        affiliate: body.affiliate,
        primaryContact: body.primaryContact,
        fullName: delegate.fullName,
        jobTitle: delegate.jobTitle || "",
        email: delegate.email,
        mobile: delegate.mobile,
        dietary: delegate.dietary || "None",
        accessibility: delegate.accessibility || "",
        shirtJacketSize: delegate.shirtJacketSize,
        votingMember: delegate.votingMember === "Yes" ? "Yes" : "No",
        headshotKey, badgeQrKey, votingQrKey,
        delegateQrValue, votingQrValue,
        checkedInAt: null
      };

      const recordKey = `delegate/${delegateId}`;
      await records.setJSON(recordKey, row);
      index.push(recordKey);
      created.push({ delegateId, badgeId, fullName: row.fullName, votingQrGenerated: Boolean(votingQrKey) });
    }

    await records.setJSON("delegates-index", index);
    return json({ ok: true, delegates: created }, 201);
  } catch (error) {
    console.error(error);
    return json({ error: error.message || "Registration failed." }, 500);
  }
};
