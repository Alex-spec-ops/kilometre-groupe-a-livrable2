// Contrôle automatique des vidéos produites : durée, son, planche de 6 images (livrable2/controles/).
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');
const { demarrer, RACINE } = require('./serveur');
const EDGE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
(async () => {
  const slugs = process.argv.slice(2);
  let attente = null;
  const srv = await demarrer(8767, f => { if (f.type === 'controle' && f.fichier.endsWith('.json') && attente) attente(f); });
  for (const s of slugs) {
    const edge = spawn(EDGE, ['--headless=new', '--autoplay-policy=no-user-gesture-required', `--user-data-dir=${path.join(os.tmpdir(), 'edge-controle-' + Date.now())}`, '--remote-debugging-port=0', `http://localhost:8767/outil/verifier.html?p=${s}`], { stdio: 'ignore' });
    const f = await Promise.race([new Promise(r => attente = r), new Promise(r => setTimeout(() => r(null), 90000))]);
    edge.kill();
    console.log(s, f ? fs.readFileSync(f.fichier, 'utf8') : 'ÉCHEC du contrôle');
  }
  srv.close();
})();
