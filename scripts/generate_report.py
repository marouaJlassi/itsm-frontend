import base64, html, json, os, shutil, subprocess, urllib.request
from datetime import datetime, timezone
from pathlib import Path

E = html.escape
env = os.getenv
OUT = Path("pipeline-report")
OUT.mkdir(exist_ok=True)
K = {"cov": "—"}

BUILD_NUMBER = env("BUILD_NUMBER", "")
BASE = env("BUILD_URL", "#").rstrip("/") + "/"
IMAGE_REPO = env("IMAGE_REPO", "maroua256/itsm-frontend")
IMAGE = f"{IMAGE_REPO}:{env('TAG', BUILD_NUMBER)}"
SONAR_URL = env("SONAR_HOST_URL", "http://127.0.0.1:9000").rstrip("/")
FRONTEND_PORT = env("FRONTEND_PORT", "8083")
K8S_NS = "itsm"

# Names must match the stage names in the Jenkinsfile exactly.
STAGES = [
    ("Checkout", "📥", "Récupère le code depuis GitHub (branche master)."),
    ("Install", "📚", "Installe les dépendances avec npm ci."),
    ("Lint", "🧹", "Vérifie le style et la qualité du code (ESLint)."),
    ("Typecheck", "📐", "Vérifie les types TypeScript."),
    ("Unit tests", "🧪", "Tests unitaires Vitest et couverture de code."),
    ("SonarQube Analysis", "🔍", "Bugs, vulnérabilités et code smells."),
    ("Build", "🔨", "Compile l'application React avec Vite (dist/)."),
    ("Archive", "🎁", "Archive le dossier dist/ dans Jenkins."),
    ("Docker Build", "🐳", "Construit l'image Docker du frontend."),
    ("Docker Push", "🚀", "Publie l'image sur Docker Hub."),
    ("Docker Compose", "🧩", "Lance l'application avec Docker Compose."),
    ("Deploy to Kubernetes", "☸️", "Déploie sur Minikube (namespace itsm)."),
    ("Monitoring", "📈", "Vérifie Prometheus, Grafana, node-exporter et cAdvisor."),
]

ST = {
    "SUCCESS": ("Réussi", "ok"), "FAILED": ("Échoué", "ko"),
    "UNSTABLE": ("Instable", "warn"), "ABORTED": ("Annulé", "warn"),
    "NOT_EXECUTED": ("Non exécuté", "mute"), "IN_PROGRESS": ("En cours", "info"),
}


def get_stages():
    build_url = env("BUILD_URL", "").rstrip("/")
    user, token = env("JENKINS_USER"), env("JENKINS_TOKEN")
    if not (build_url and user and token):
        print("Variables Jenkins manquantes")
        return {}
    auth = base64.b64encode(f"{user}:{token}".encode()).decode()
    req = urllib.request.Request(build_url + "/wfapi/describe",
                                 headers={"Authorization": f"Basic {auth}"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return {s["name"]: s for s in json.load(r).get("stages", [])}
    except Exception as exc:
        print("API Jenkins indisponible:", exc)
        return {}


def dur(ms):
    m, s = divmod(int((ms or 0) / 1000), 60)
    return f"{m} min {s:02d} s" if m else f"{s} s"


def git_short():
    if env("GIT_SHORT"):
        return env("GIT_SHORT")
    if env("GIT_COMMIT"):
        return env("GIT_COMMIT")[:7]
    try:
        return subprocess.check_output(["git", "rev-parse", "--short", "HEAD"],
                                       text=True, stderr=subprocess.DEVNULL).strip()
    except Exception:
        return ""


def btn(href, label, blank=True):
    t = " target='_blank' rel='noopener'" if blank else ""
    return f"<a class='btn'{t} href='{E(href)}'>{E(label)}</a>"


NA = "<p class='muted'>Rapport introuvable.</p>"


def coverage():
    """Parse Vitest's coverage/lcov.info (also used by SonarQube)."""
    p = Path("coverage/lcov.info")
    if not p.exists():
        return NA
    s = dict.fromkeys(("LF", "LH", "BRF", "BRH", "FNF", "FNH"), 0)
    for line in p.read_text(encoding="utf-8", errors="ignore").splitlines():
        k, _, v = line.partition(":")
        if k in s:
            s[k] += int(v)
    pct = lambda h, t: f"{100 * h / t:.1f} %" if t else "—"
    K["cov"] = pct(s["LH"], s["LF"])
    rows = "".join(f"<tr><td>{n}</td><td>{s[h]} / {s[t]}</td><td>{pct(s[h], s[t])}</td></tr>"
                   for n, h, t in (("Lignes", "LH", "LF"), ("Branches", "BRH", "BRF"),
                                   ("Fonctions", "FNH", "FNF")))
    table = ("<div class='scroll'><table><thead><tr><th>Type</th><th>Couvert</th><th>Taux</th></tr>"
             f"</thead><tbody>{rows}</tbody></table></div>")
    src = Path("coverage/lcov-report")
    if src.is_dir():
        # copied into the report so that Jenkins publishes and archives it
        shutil.copytree(src, OUT / "coverage", dirs_exist_ok=True)
        table += "<p>" + btn("coverage/index.html", "Ouvrir le rapport de couverture") + "</p>"
    return table


def sonar():
    return "<p>" + btn(f"{SONAR_URL}/dashboard?id=itsm-frontend", "Ouvrir SonarQube") + "</p>"


def docker_build():
    return f"<p class='facts'>Image : <code>{E(IMAGE)}</code> et <code>:latest</code></p>"


def docker_push():
    url = f"https://hub.docker.com/r/{IMAGE_REPO}/tags"
    return (f"<p class='facts'>Image : <code>{E(IMAGE)}</code></p><p>"
            + btn(url, "Voir sur Docker Hub") + "</p>")


def archive():
    return "<p>" + btn(BASE + "artifact/dist/", "Voir les fichiers dist/") + "</p>"


def compose():
    return "<p>" + btn(f"http://localhost:{FRONTEND_PORT}", "Ouvrir l'application") + "</p>"


def k8s():
    return (f"<p class='facts'>Namespace : <code>{K8S_NS}</code> — déploiement "
            "<code>itsm-frontend</code>, backend dans <code>itsm-tickets</code></p>")


def monitoring():
    return ("<p>" + btn("http://localhost:9090/targets", "Prometheus") + " "
            + btn("http://localhost:3001", "Grafana") + "</p>")


DET = {
    "Unit tests": coverage,
    "SonarQube Analysis": sonar,
    "Archive": archive,
    "Docker Build": docker_build,
    "Docker Push": docker_push,
    "Docker Compose": compose,
    "Deploy to Kubernetes": k8s,
    "Monitoring": monitoring,
}

CSS = """
:root{--bg:#f4f6fb;--card:#fff;--text:#1d2433;--muted:#6b7488;--line:#e4e8f0;--ok:#16a34a;--ko:#dc2626;--warn:#d97706;--info:#2563eb;--mute:#8b94a7;--accent:#4f46e5}
@media(prefers-color-scheme:dark){:root{--bg:#0f1420;--card:#171e2e;--text:#e6e9f2;--muted:#9aa3b8;--line:#263049}}
*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;background:var(--bg);color:var(--text);line-height:1.55}
.wrap{max-width:1050px;margin:0 auto;padding:28px 18px 60px}
header{background:linear-gradient(135deg,#4f46e5,#0ea5e9);color:#fff;border-radius:18px;padding:28px 30px;margin-bottom:22px}
header h1{margin:0 0 6px}.meta{display:flex;flex-wrap:wrap;gap:10px 22px;margin-top:14px;font-size:.88rem}
.global{display:inline-block;margin-top:14px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,.2);font-weight:600}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px;margin-bottom:24px}
.kpi{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 18px}
.kpi b{display:block;font-size:1.8rem}.kpi span{color:var(--muted);font-size:.85rem}
.kpi.ok b{color:var(--ok)}.kpi.ko b{color:var(--ko)}.kpi.warn b{color:var(--warn)}.kpi.info b{color:var(--info)}
.stage{background:var(--card);border:1px solid var(--line);border-left:6px solid var(--mute);border-radius:16px;padding:18px 22px;margin-bottom:14px}
.stage.ok{border-left-color:var(--ok)}.stage.ko{border-left-color:var(--ko)}.stage.warn{border-left-color:var(--warn)}.stage.info{border-left-color:var(--info)}
.head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}.head h2{margin:0;font-size:1.1rem}
.badge{padding:4px 12px;border-radius:999px;font-size:.8rem;font-weight:700;color:#fff;background:var(--mute)}
.badge.ok{background:var(--ok)}.badge.ko{background:var(--ko)}.badge.warn{background:var(--warn)}.badge.info{background:var(--info)}
.desc,.muted{color:var(--muted)}.facts{font-size:.85rem;color:var(--muted);margin-bottom:8px}
.scroll{overflow-x:auto;border:1px solid var(--line);border-radius:10px;margin-bottom:10px}table{border-collapse:collapse;width:100%;font-size:.85rem}
th,td{padding:8px 12px;text-align:left;border-bottom:1px solid var(--line)}th{background:var(--bg);color:var(--muted)}
.btn{display:inline-block;padding:7px 14px;border-radius:9px;background:var(--accent);color:#fff;text-decoration:none;font-size:.85rem;font-weight:600;margin-right:6px}
.good{color:var(--ok);font-weight:600}.ko-t{color:var(--ko)}.warn-t{color:var(--warn)}
footer{text-align:center;color:var(--muted);font-size:.8rem;margin-top:30px}
"""

jobs = get_stages()
total = {"ok": 0, "ko": 0, "other": 0}
sections = ""
for name, icon, desc in STAGES:
    job = jobs.get(name)
    label, cls = ST.get(job.get("status"), ("Inconnu", "mute")) if job else ("Non trouvé", "mute")
    total[cls if cls in ("ok", "ko") else "other"] += 1
    facts = f"Stage : <code>{E(name)}</code>"
    if job:
        facts += f" — Durée : {dur(job.get('durationMillis'))}"
    try:
        details = DET.get(name, lambda: "")()
    except Exception as exc:
        details = f"<p class='muted'>Erreur : {E(str(exc))}</p>"
    sections += (f"<section class='stage {cls}'><div class='head'><h2>{icon} {E(name)}</h2>"
                 f"<span class='badge {cls}'>{label}</span></div><p class='desc'>{E(desc)}</p>"
                 f"<div class='facts'>{facts}</div>{details}</section>")

if total["ko"]:
    verdict = f"⚠️ {total['ko']} stage(s) en échec"
elif total["ok"] == len(STAGES):
    verdict = "✅ Tous les stages sont réussis"
else:
    verdict = "ℹ️ Certains stages sont ignorés ou introuvables"

now = datetime.now(timezone.utc).strftime("%d/%m/%Y %H:%M UTC")
job_name = env("JOB_NAME", "itsm-frontend")
page = f"""<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Rapport Jenkins — {E(job_name)}</title><style>{CSS}</style></head>
<body><div class="wrap"><header><h1>Rapport du pipeline Jenkins</h1>
<p>{E(job_name)} — qualité, sécurité et déploiements</p>
<div class="meta"><span>🔖 Commit : <b>{E(git_short())}</b></span>
<span>🔗 <a style="color:#fff" href="{E(BASE)}">Build #{E(BUILD_NUMBER)}</a></span>
<span>🐳 {E(IMAGE)}</span>
<span>🕒 {now}</span></div><div class="global">{E(verdict)}</div></header>
<div class="cards">
<div class="kpi ok"><b>{total['ok']}</b><span>Stages réussis</span></div>
<div class="kpi ko"><b>{total['ko']}</b><span>Stages échoués</span></div>
<div class="kpi warn"><b>{total['other']}</b><span>Autres</span></div>
<div class="kpi info"><b>{E(K['cov'])}</b><span>Couverture (lignes)</span></div>
</div>{sections}<footer>Généré par Jenkins — {now}</footer></div></body></html>"""

(OUT / "index.html").write_text(page, encoding="utf-8")
print("Rapport généré : pipeline-report/index.html")