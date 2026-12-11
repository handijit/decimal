#!/bin/sh
# The gate measures the source; this measures the tarball a consumer installs. It packs the built
# package, installs the tarball into an empty project with its optional peer, and loads every
# entry by its published name as an ES module and as CommonJS, then runs a formula and a schema
# through each. Run it after `npm run build`. Network access is needed for Zod.
set -e

ROOT="$(pwd)"
NAME="$(node -p "require('./package.json').name")"
TARBALL="$ROOT/$(npm pack --silent | tail -n 1)"

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"; rm -f "$TARBALL"' EXIT
cd "$WORK"
npm init -y >/dev/null
npm install --ignore-scripts --no-audit --no-fund --loglevel=error \
  "$TARBALL" zod@^4.2.0

cat > esm.mjs <<'JS'
import { asPrice4, asQty4, lineAmount, toDecimalText } from "@handijitcom/decimal";
import { kurus, qty4, scaleOf } from "@handijitcom/decimal/zod";

if (toDecimalText(lineAmount(asQty4(25_000), asPrice4(123_456)), 2) !== "30.86") {
  throw new Error("ESM: the core entry is broken");
}
if (qty4().parse(25_000) !== 25_000 || scaleOf(kurus())?.currencyField !== "currency") {
  throw new Error("ESM: the zod entry is broken");
}
console.log("@handijitcom/decimal, @handijitcom/decimal/zod: ESM OK");
JS

cat > cjs.cjs <<'JS'
const { asKurus, asPct2, percentOf } = require("@handijitcom/decimal");
const { rate6, scaleOf } = require("@handijitcom/decimal/zod");

if (percentOf(asKurus(112_950), asPct2(2000)) !== 22_590) {
  throw new Error("CJS: the core entry is broken");
}
if (rate6().safeParse(0).success || scaleOf(rate6())?.scale !== 6) {
  throw new Error("CJS: the zod entry is broken");
}
console.log("@handijitcom/decimal, @handijitcom/decimal/zod: CJS OK");
JS

node esm.mjs
node cjs.cjs
