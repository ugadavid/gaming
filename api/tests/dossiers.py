"""Vérifie le chargement de l’API sans utiliser de configuration réelle ni de base."""
import os
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory

API = Path(__file__).resolve().parents[1]


def check(public, private):
    public.mkdir(parents=True)
    private.mkdir(exist_ok=True)
    shutil.copyfile(API / "public/index.php", public / "index.php")
    for name in ("validate.php", "accounts.php", "community.php", "arena.php", "models.json"):
        shutil.copyfile(API / name, private / name)
    (private / "config.php").write_text(
        "<?php return ['origins'=>['https://test.invalid'],'hourly'=>[]];",
        encoding="utf-8",
    )
    # OPTIONS charge les modules et la configuration avant toute connexion MySQL.
    probe = """
        $_SERVER['REQUEST_METHOD']='OPTIONS';
        $_SERVER['HTTP_ORIGIN']='https://test.invalid';
        register_shutdown_function(function(){ echo http_response_code(); });
        require 'index.php';
    """
    env = os.environ.copy()
    env.pop("GAMING_CONFIG", None)
    result = subprocess.run(["php", "-r", probe], cwd=public, env=env,
                            capture_output=True, text=True, check=True)
    if result.stdout != "204":
        raise RuntimeError(f"{public.name} · {result.stdout} {result.stderr}")
    print(f"OK · {public.name} → {private.name}")


if __name__ == "__main__":
    with TemporaryDirectory() as work:
        root = Path(work)
        check(root / "api/public", root / "api")
        check(root / "www-gaming", root / "rift-gaming-private")
