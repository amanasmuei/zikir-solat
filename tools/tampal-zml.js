// Tampalan untuk `zeus preview`: qjsc tidak dapat membaca medan kelas bernama `set`
// dalam @zeppos/zml (SyntaxError: invalid property name). Buang bila zml/zeus sudah dibaiki.
const fs = require('fs')
const path = require('path')

const fail = path.join(__dirname, '../node_modules/@zeppos/zml/dist/zml-app.js')
const lama = '{set=/* @__PURE__ */ new Set;'
const baru = '{constructor(){this.set=new Set}'

const kod = fs.readFileSync(fail, 'utf8')
if (kod.includes(lama)) {
  fs.writeFileSync(fail, kod.split(lama).join(baru))
  console.log('tampal-zml: zml-app.js ditampal')
} else if (!kod.includes(baru)) {
  console.error('tampal-zml: corak tidak dijumpai dalam zml-app.js, semak semula versi @zeppos/zml')
  process.exit(1)
}
