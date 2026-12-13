"""Build the public player from the checked-in programme and v1.0.0 release."""
import argparse
import hashlib
import json
import shutil
import subprocess
import zipfile
from pathlib import Path

WEB = Path(__file__).resolve().parent
ROOT = WEB.parent
SOURCE = ROOT / "George-Russell-63"


def hashes(path):
    return {name: digest for digest, name in
            (line.split("  ", 1) for line in path.read_text().splitlines())}


def check(path, expected):
    h = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            h.update(chunk)
    if h.hexdigest() != expected:
        raise ValueError(f"Checksum mismatch: {path}")


def prepare_videos(archive, out):
    check(archive, hashes(ROOT / "SHA256SUMS.txt")["George-Russell-63.zip"])
    files = hashes(ROOT / "FILES.sha256")
    with zipfile.ZipFile(archive) as src:
        for key, digest in files.items():
            if not key.startswith(("Films/", "Extras/")) or not key.endswith(".mp4"):
                continue
            dst = out / key
            if not dst.resolve().is_relative_to(out.resolve()):
                raise ValueError(key)
            dst.parent.mkdir(parents=True, exist_ok=True)
            with src.open(f"{SOURCE.name}/{key}") as stream, dst.open("xb") as f:
                shutil.copyfileobj(stream, f, 1024 * 1024)
            check(dst, digest)


def make_lite(out, film, start):
    """Remux at pre-existing IDR boundaries. Keep each original AAC track intact."""
    dest = out / "Lite" / Path(film["file"]).name
    dest.parent.mkdir(exist_ok=True)
    subprocess.run([
        "ffmpeg", "-v", "error", "-nostdin", "-n",
        "-ss", str(start), "-t", str(film["t"]), "-i", out / "Extras/63-Mobile.mp4",
        "-i", out / film["file"], "-map", "0:v:0", "-map", "1:a:0",
        "-c", "copy", "-map_chapters", "-1", "-movflags", "+faststart", dest
    ], check=True)
    video, audio = json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries",
        "stream=codec_name,duration,width,height,nb_frames,start_time", "-of", "json", dest
    ]))["streams"]
    if (video["codec_name"] != "h264" or audio["codec_name"] != "aac"
            or (video["width"], video["height"]) != (1280, 720)
            or int(video["nb_frames"]) != 50 * film["t"]
            or any(abs(float(s["start_time"])) > 0.001 or
                   abs(float(s["duration"]) - film["t"]) > 0.001 for s in (video, audio))):
        raise ValueError(f"Invalid streams: {dest} {video} {audio}")
    film["lite"] = dest.relative_to(out).as_posix()


def book_page(path):
    text = path.read_text().replace("../63.html#", "../#")
    text = text.replace("车迷私人收藏", "车迷制作").replace("私人纪念", "车迷纪念")
    text = text.replace("img-src data:", "img-src 'self' data:")
    icon = '<link rel="icon" href="../63.svg" type="image/svg+xml">'
    text = text.replace("<title>", icon + "<title>", 1)
    if path.stem in ("Copse", "Gold-Dust"):
        name = "copse" if path.stem == "Copse" else "sleeve"
        text = text.replace("<body>", f'<link rel="stylesheet" href="../book.css"><body class="{name}">', 1)
        # The offline files set a fixed virtual viewport for the print-sized sheets.
        text = text.replace("if(innerWidth<728){document.querySelector('meta[name=viewport]').content='width=742';}", "")
        text = text.replace("if(innerWidth<492)document.querySelector('meta[name=viewport]').content='width=498'", "")
        if name == "copse":
            text = text.replace("<main>", '<main><nav class="return-link screen"><i>63</i>'
                                '<a href="../#01">←　返回放映厅</a></nav>', 1)
    return text


def build(archive, out):
    # Use a new staging directory. Only allow explicitly selected site assets.
    out.mkdir(parents=True)
    for name in ("index.html", "site.css", "book.css", "63.svg", "player.js"):
        shutil.copyfile(WEB / name, out / name)
    shutil.copyfile(out / "index.html", out / "63.html")
    for folder, patterns in (("Index", ("*.jpg", "*.csv")),
                             ("Book", ("*.html", "*.pdf")), ("Extras", ("*.m4a",))):
        dest = out / folder
        dest.mkdir()
        for pattern in patterns:
            for p in (SOURCE / folder).glob(pattern):
                if p.suffix == ".html":
                    (dest / p.name).write_text(book_page(p))
                else:
                    shutil.copyfile(p, dest / p.name)
    prepare_videos(archive, out)
    content = (SOURCE / "63.html").read_text()
    data = content.split("<script>const films=", 1)[1].split(";</script>", 1)[0]
    films = json.loads(data)
    elapsed = 0
    for film in films:
        if film["w"] > film["h"]:
            make_lite(out, film, elapsed)
        for name in [film["file"], film["cover"], film["thumb"],
                     *(x[0] for x in film.get("extras", []))]:
            if not (out / name).is_file():
                raise FileNotFoundError(name)
        elapsed += film["t"]
    if elapsed != 300 or len(films) != 5:
        raise ValueError("Check the programme and chapter boundaries")
    (out / "films.js").write_text("const films=" + json.dumps(
        films, ensure_ascii=False, separators=(",", ":")) + ";\n")
    total = sum(p.stat().st_size for p in out.rglob("*") if p.is_file())
    if total > 1_000_000_000:
        raise ValueError("Site exceeds GitHub Pages size limit")
    print(f"{len(films)} films · {elapsed} s · {total / 1_000_000:.1f} MB")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("archive", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    build(args.archive, args.output)
