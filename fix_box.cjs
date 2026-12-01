const fs = require("fs");
let lines = fs.readFileSync("features/workspaces/treasuryClient.ts", "utf8").split("\n");
lines = `    box.innerHTML = '<div class="res-box"><div class="res-head"><span dir="ltr" style="font-family:monospace;font-weight:800;">' + d.entryId + '</span><span class="badge ' + (blk ? 'badge-blk' : 'badge-ok') + '">' + (blk ? L.blk : L.ok) + '</span></div>' +\n      '<div>' + L.net + '<b dir="ltr">$' + Number(tx.netUsd).toLocaleString() + '</b> | ' + L.tax + '<b dir="ltr">$' + Number(tx.vatUsd).toLocaleString() + '</b>' + (Number(tx.whtUsd) > 0 ? ' | WHT: <b dir="ltr">-$' + Number(tx.whtUsd).toLocaleString() + '</b>' : '') + ' | ' + L.tot + '<b dir="ltr">$' + Number(tx.totalGrossUsd).toLocaleString() + '</b></div>' +`;
fs.writeFileSync("features/workspaces/treasuryClient.ts", lines.join("\n"));
console.log("BOX.INNERHTML RESTORED!");
