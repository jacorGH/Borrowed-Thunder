"""Create the single stable GitMobile archive beside the checkout."""

from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import subprocess
import tempfile

root = Path(__file__).resolve().parents[1]
name = "borrowed-thunder"
skip = {".git", ".ruff_cache", "__pycache__", "node_modules", ".DS_Store"}
out = root.parent / (name + ".zip")


def include(path):
    return (
        path.is_file()
        and not path.is_symlink()
        and not skip.intersection(path.relative_to(root).parts)
        and path.suffix not in {".pyc", ".mp4", ".wav", ".zip", ".log"}
    )


with tempfile.TemporaryDirectory(dir=root.parent) as work:
    staged = Path(work) / out.name
    with ZipFile(staged, "w", ZIP_DEFLATED, compresslevel=9) as archive:
        for file in sorted(root.rglob("*")):
            if include(file):
                archive.write(
                    file, name + "/" + file.relative_to(root).as_posix()
                )
    with ZipFile(staged) as archive:
        files = archive.namelist()
        assert len(files) == len(set(files))
        assert all(k.startswith(name + "/") for k in files)
        assert {
            name + "/" + x
            for x in [
                "index.html",
                "web/index.html",
                ".nojekyll",
                "PROJECT.md",
                "sw.js",
            ]
        } <= set(files)
        assert archive.testzip() is None
        archive.extractall(work)
    for suite in ["rules", "crossing", "road", "cache"]:
        subprocess.run(
            ["node", "tests/" + suite + ".mjs"],
            cwd=Path(work) / name,
            check=True,
        )
    staged.replace(out)
    print(out.name, len(files), "files", out.stat().st_size, "bytes")
