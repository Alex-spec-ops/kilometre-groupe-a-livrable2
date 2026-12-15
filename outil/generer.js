// Production automatique des vidéos : pour chaque prospect qui a une dictée,
// ouvre la page de montage dans Edge sans fenêtre, attend la vidéo, mesure le temps.
// Usage : node generer.js [slug ...]
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { demarrer, RACINE } = require('./serveur');

const EDGE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const PORT = 8766;

(async () => {
  const prospects = JSON.parse(fs.readFileSync(path.join(__dirname, 'prospects.json'), 'utf8'));
  const dictees = fs.existsSync(path.join(RACINE, 'dictees')) ? fs.readdirSync(path.join(RACINE, 'dictees')) : [];
  const demandes = process.argv.slice(2);
  const cibles = prospects.filter(p => (!demandes.length || demandes.includes(p.slug)) && dictees.some(f => f.startsWith(p.slug + '.')));
  if (!cibles.length) return console.log('Aucune dictée trouvée dans livrable2/dictees/ : enregistrez-en une avec http://localhost:8765/');

  let attente = null;
  const srv = await demarrer(PORT, f => { if (f.type === 'video' && attente) attente(f); });
  const bilan = [];
  for (const p of cibles) {
    const debut = Date.now();
    const profil = path.join(require('os').tmpdir(), 'edge-montage-' + p.slug + '-' + Date.now());
    const edge = spawn(EDGE, ['--headless=new', '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--window-size=1280,720', `--user-data-dir=${profil}`, '--remote-debugging-port=0', `http://localhost:${PORT}/outil/montage.html?p=${p.slug}`], { stdio: 'ignore' });
    const f = await Promise.race([new Promise(r => attente = r), new Promise(r => setTimeout(() => r(null), 240000))]);
    edge.kill();
    const s = ((Date.now() - debut) / 1000).toFixed(0);
    if (!f) { console.log(`${p.slug} : ÉCHEC (pas de vidéo après 4 min)`); continue; }
    const mo = (fs.statSync(f.fichier).size / 1e6).toFixed(1);
    console.log(`${p.slug} : ${path.relative(RACINE, f.fichier)} (${mo} Mo) en ${s} s`);
    bilan.push({ slug: p.slug, fichier: path.relative(RACINE, f.fichier), mo: +mo, secondes: +s, le: new Date().toISOString() });
  }
  // le bilan cumule les montages successifs (un par prospect, le plus récent gagne)
  const fb = path.join(RACINE, 'videos', 'bilan.json');
  const ancien = fs.existsSync(fb) ? JSON.parse(fs.readFileSync(fb, 'utf8')) : [];
  fs.writeFileSync(fb, JSON.stringify([...ancien.filter(a => !bilan.some(b => b.slug === a.slug)), ...bilan], null, 2));
  srv.close();
})();
