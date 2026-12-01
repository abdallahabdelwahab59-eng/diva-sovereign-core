const fs = require("fs");
let p = fs.readFileSync("features/workspaces/invoicePrintEngine.ts", "utf8");
p = p.replace(
  `var whtRow = docData.wht ? '<tr><th>' + (isRtl ? 'خصم من المنبع (WHT)' : 'Withholding Tax (WHT)') + '</th><td dir="ltr">-$' + Number(docData.wht).toLocaleString() + '</td></tr>' : '';`,
  `var whtRow = docData.wht ? ('<tr><th>' + (isRtl ? 'خصم من المنبع (WHT)' : 'Withholding Tax (WHT)') + '</th><td dir="ltr">-' + String.fromCharCode(36) + Number(docData.wht).toLocaleString() + '</td></tr>') : '';`
);
fs.writeFileSync("features/workspaces/invoicePrintEngine.ts", p);

const c = fs.readFileSync("features/workspaces/treasuryClient.ts", "utf8");
const pBody = p.slice(p.indexOf("return `") + 8, p.lastIndexOf("`;"));
let cBody = c.slice(c.indexOf("const code = `") + 14, c.lastIndexOf("`;"));
cBody = cBody.replace("${getPrintDocumentJs()}", pBody).replace("${dict}", "{}");

new Function(cBody);
console.log("CLIENT_JS_OK! 100% VALID!");
