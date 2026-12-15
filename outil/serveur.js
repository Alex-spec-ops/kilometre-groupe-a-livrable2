// Serveur local de l'outil vidéo (aucune dépendance) : sert le dossier livrable2/
// et reçoit les fichiers produits par le navigateur (dictées, vidéos, vignettes).
const http = require('http');
const fs = require('fs');
const path = require('path');

const RACINE = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webm': 'video/webm', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.css': 'text/css' };
const DOSSIERS = { dictee: 'dictees', video: 'videos', vignette: 'videos', controle: 'controles' };

function demarrer(port = 8765, surFichier = () => {}) {
  const srv = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'POST' && url.pathname === '/enregistrer') {
      const type = url.searchParams.get('type');
      const slug = (url.searchParams.get('slug') || '').replace(/[^a-z0-9-]/g, '');
      const ext = (url.searchParams.get('ext') || 'webm').replace(/[^a-z0-9]/g, '');
      if (!DOSSIERS[type] || !slug) { res.writeHead(400); return res.end('type ou slug invalide'); }
      const morceaux = [];
      req.on('data', c => morceaux.push(c));
      req.on('end', () => {
        const dossier = path.join(RACINE, DOSSIERS[type]);
        fs.mkdirSync(dossier, { recursive: true });
        const fichier = path.join(dossier, slug + (type === 'vignette' ? '-vignette' : '') + '.' + ext);
        if (type === 'dictee') for (const f of fs.readdirSync(dossier)) if (f.startsWith(slug + '.')) fs.unlinkSync(path.join(dossier, f));
        fs.writeFileSync(fichier, Buffer.concat(morceaux));
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, fichier: path.relative(RACINE, fichier) }));
        surFichier({ type, slug, fichier });
      });
      return;
    }
    if (url.pathname === '/dictees') {
      const d = path.join(RACINE, 'dictees');
      const liste = fs.existsSync(d) ? fs.readdirSync(d) : [];
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(liste));
    }
    let p = path.normalize(path.join(RACINE, decodeURIComponent(url.pathname === '/' ? '/outil/dictee.html' : url.pathname)));
    if (!p.startsWith(RACINE) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end('introuvable'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(p).pipe(res);
  });
  return new Promise(r => srv.listen(port, '127.0.0.1', () => r(srv)));
}

module.exports = { demarrer, RACINE };
if (require.main === module) {
  // Mode outil : chaque dictée reçue lance aussitôt le montage de la vidéo correspondante.
  const { spawn } = require('child_process');
  // File d'attente : un seul montage à la fois, et une nouvelle prise remplace celle en attente.
  const file = []; let enCours = false;
  const suivant = () => {
    if (enCours || !file.length) return;
    const slug = file.shift(); enCours = true;
    console.log(new Date().toLocaleTimeString('fr-FR') + ' montage lancé pour ' + slug);
    spawn(process.execPath, [path.join(__dirname, 'generer.js'), slug], { stdio: 'inherit' }).on('exit', () => { enCours = false; suivant(); });
  };
  demarrer(8765, f => {
    if (f.type !== 'dictee') return;
    console.log(new Date().toLocaleTimeString('fr-FR') + ' dictée reçue pour ' + f.slug);
    if (!file.includes(f.slug)) file.push(f.slug);
    suivant();
  }).then(() => console.log('Outil prêt : http://localhost:8765/  (dictée)'));
}
