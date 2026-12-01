const fs = require("fs");
["features/workspaces/invoicePrintEngine.ts", "features/workspaces/treasuryClient.ts"].forEach(f => {
  let s = fs.readFileSync(f, "utf8");
  s = s.replace(/<td dir="ltr">' \+/g, '<td dir="ltr">\' + String.fromCharCode(36) +');
  s = s.replace(/<td dir="ltr"><b>' \+/g, '<td dir="ltr"><b>\' + String.fromCharCode(36) +');
  s = s.replace(/<b dir="ltr">' \+/g, '<b dir="ltr">\' + String.fromCharCode(36) +');
  s = s.replace(/<b dir="ltr">-' \+/g, '<b dir="ltr">-\' + String.fromCharCode(36) +');
  fs.writeFileSync(f, s);
});

const p = fs.readFileSync("features/workspaces/invoicePrintEngine.ts", "utf8");
const c = fs.readFileSync("features/workspaces/treasuryClient.ts", "utf8");
const pBody = p.slice(p.indexOf("return `") + 8, p.lastIndexOf("`;"));
let cBody = c.slice(c.indexOf("const code = `") + 14, c.lastIndexOf("`;"));
cBody = cBody.replace("${getPrintDocumentJs()}", pBody).replace("${dict}", "{}");
new Function(cBody);
console.log("CLIENT_JS_OK! 100% VALID!");
