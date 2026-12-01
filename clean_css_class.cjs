const fs = require('fs');
let ts = fs.readFileSync('features/workspaces/treasurySuiteUI.ts', 'utf8');

ts = ts.replace(
  '.btn-primary{',
  '.emp-cta{display:inline-block;margin-top:10px;padding:10px 18px;background:#ffffff;color:#020617;text-decoration:none;font-weight:800;font-size:13px}.btn-primary{'
);

ts = ts.replace(
  /<a href=" \+ u \+ "[^>]*>دخول كموظف الآن<\/a>/,
  '<a class="emp-cta" href="' + u + '" target="_blank">دخول كموظف الآن</a>'
);

fs.writeFileSync('features/workspaces/treasurySuiteUI.ts', ts);
console.log('CLEAN_ARCHITECTURE_APPLIED');
