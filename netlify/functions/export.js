import ExcelJS from "exceljs";
import { assetsStore, requireAdmin, readAllDelegates } from "./_shared.js";

export default async (req) => {
  try {
    const url = new URL(req.url);
    requireAdmin(url.searchParams.get("pin"));
    const rows = await readAllDelegates();
    const assets = assetsStore();
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet("Delegates", { views: [{ state: "frozen", ySplit: 1 }] });
    ws.columns = [
      {header:"Delegate ID",key:"delegateId",width:22},{header:"Badge ID",key:"badgeId",width:24},
      {header:"Affiliate",key:"affiliate",width:20},{header:"Primary Contact",key:"primaryName",width:24},
      {header:"Primary Email",key:"primaryEmail",width:30},{header:"Primary Mobile",key:"primaryMobile",width:18},
      {header:"Delegate Name",key:"fullName",width:26},{header:"Job Title",key:"jobTitle",width:24},
      {header:"Delegate Email",key:"email",width:30},{header:"Mobile",key:"mobile",width:18},
      {header:"Dietary",key:"dietary",width:16},{header:"Accessibility",key:"accessibility",width:24},
      {header:"Shirt / Jacket Size",key:"shirtJacketSize",width:18},{header:"Voting Member",key:"votingMember",width:15},{header:"Checked In At",key:"checkedInAt",width:24},
      {header:"Headshot",key:"headshot",width:18},{header:"Delegate QR",key:"delegateQr",width:18},
      {header:"Voting QR",key:"votingQr",width:18}
    ];
    ws.getRow(1).font = { bold: true };
    ws.getRow(1).height = 25;

    for (const x of rows) {
      const row = ws.addRow({
        delegateId:x.delegateId,badgeId:x.badgeId,affiliate:x.affiliate,
        primaryName:x.primaryContact?.fullName||"",primaryEmail:x.primaryContact?.email||"",primaryMobile:x.primaryContact?.mobile||"",
        fullName:x.fullName,jobTitle:x.jobTitle,email:x.email,mobile:x.mobile,dietary:x.dietary,
        accessibility:x.accessibility,shirtJacketSize:x.shirtJacketSize||"",votingMember:x.votingMember,checkedInAt:x.checkedInAt||""
      });
      row.height = 95;
      const rowNo = row.number;
      const addImage = async (key, col, ext="png") => {
        if (!key) return;
        const arr = await assets.get(key, { type: "arrayBuffer" });
        if (!arr) return;
        const imageId = wb.addImage({ buffer: Buffer.from(arr), extension: ext });
        ws.addImage(imageId, { tl: { col: col-1+0.1, row: rowNo-1+0.1 }, ext: { width: 85, height: 85 } });
      };
      const photoExt = x.headshotKey.endsWith(".png") ? "png" : "jpeg";
      await addImage(x.headshotKey,16,photoExt);
      await addImage(x.badgeQrKey,17,"png");
      await addImage(x.votingQrKey,18,"png");
    }

    const buffer = await wb.xlsx.writeBuffer();
    return new Response(buffer, {
      headers: {
        "content-type":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "content-disposition":`attachment; filename="FEDUSA_Conference_Delegates.xlsx"`
      }
    });
  } catch (error) {
    return new Response(error.message, { status: 401 });
  }
};
