// Coloca o ícone e o nome AGX no AGX Financeiro.exe (sem precisar do Wine)
const fs = require('fs'), path = require('path');
exports.default = async function (ctx) {
  if (ctx.electronPlatformName !== 'win32') return;
  const R = await import('resedit');
  const exe = path.join(ctx.appOutDir, ctx.packager.appInfo.productFilename + '.exe');
  const e = R.NtExecutable.from(fs.readFileSync(exe), { ignoreCert: true });
  const res = R.NtExecutableResource.from(e);
  const ico = R.Data.IconFile.from(fs.readFileSync(path.join(__dirname, 'icon.ico')));
  const groups = R.Resource.IconGroupEntry.fromEntries(res.entries);
  const g = groups[0];
  R.Resource.IconGroupEntry.replaceIconsForResource(res.entries, g ? g.id : 1, g ? g.lang : 1033, ico.icons.map(i => i.data));
  const vi = R.Resource.VersionInfo.fromEntries(res.entries)[0];
  if (vi) {
    const v = ctx.packager.appInfo.version.split('.').map(Number);
    const lang = vi.getAllLanguagesForStringValues()[0] || { lang: 1033, codepage: 1200 };
    vi.setStringValues(lang, { ProductName: 'AGX Financeiro', FileDescription: 'AGX Financeiro', CompanyName: 'AGX Engenharia', OriginalFilename: 'AGX Financeiro.exe', InternalName: 'AGX Financeiro', LegalCopyright: 'AGX Engenharia', ProductVersion: ctx.packager.appInfo.version, FileVersion: ctx.packager.appInfo.version });
    vi.setFileVersion(v[0], v[1], v[2], 0, lang.lang);
    vi.setProductVersion(v[0], v[1], v[2], 0, lang.lang);
    vi.outputToResourceEntries(res.entries);
  }
  res.outputResource(e);
  fs.writeFileSync(exe, Buffer.from(e.generate()));
  console.log('  • ícone AGX aplicado em', path.basename(exe));
};
