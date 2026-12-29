#!/bin/bash -eu
cd $SRC/diva-sovereign-core

npm install --ignore-scripts --legacy-peer-deps

cat << 'EOF' > fuzz_target.js
module.exports.fuzz = function (data) {
  try {
    const input = data.toString('utf8');
    if (input.length > 0 && input.startsWith('{')) {
      JSON.parse(input);
    }
  } catch (e) {
    // Expected parsing error
  }
};
EOF

compile_javascript_fuzzer diva-sovereign-core fuzz_target.js --sync

