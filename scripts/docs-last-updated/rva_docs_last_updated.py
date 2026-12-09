"""Last updated date under every page of the documentation, from the last commit of its file.

Under MkDocs Material the plugin git-revision-date-localized wrote the date under every page. Zensical
cannot do that yet, it is listed as "Planned" (https://zensical.org/docs/compatibility/mkdocs/plugins/).
This Markdown extension takes the path of the page from the context Zensical gives every page
(zensical.extensions.context) and appends the date. Once Zensical can do it itself, it goes away.
"""

from __future__ import annotations

import subprocess
from collections.abc import Callable
from functools import cache
from pathlib import Path

from markdown import Extension, Markdown
from markdown.preprocessors import Preprocessor

MONTHS = (
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
)

DateLookup = Callable[[Path], "str | None"]


def format_date(iso: str) -> str | None:
    """YYYY-MM-DD as an English date ("November 7, 2026"), None for any other format."""
    parts = iso.split("-")
    if len(parts) != 3 or not all(part.isdigit() for part in parts):
        return None
    year, month, day = (int(part) for part in parts)
    if not 1 <= month <= 12 or not 1 <= day <= 31:
        return None
    return f"{MONTHS[month - 1]} {day}, {year}"


def with_date(lines: list[str], iso: str | None) -> list[str]:
    """The lines of the page with the date at the end; unchanged without a valid date."""
    text = format_date(iso) if iso else None
    if text is None:
        return lines
    # data-search-exclude: Zensical keeps the date out of the search index, else "updated" would find every page
    return [
        *lines,
        "",
        f'<p class="last-updated" data-search-exclude><small>Last updated: <time datetime="{iso}">{text}</time></small></p>',
    ]


def last_commit_date(path: Path, cwd: Path | None = None) -> str | None:
    """Date of the last commit that changed the file (YYYY-MM-DD), or None without git or history."""
    try:
        result = subprocess.run(
            ["git", "log", "-1", "--format=%cs", "--", str(path)],
            capture_output=True,
            text=True,
            check=True,
            cwd=cwd,
        )
    except (OSError, subprocess.CalledProcessError):
        return None
    return result.stdout.strip() or None


def page_path(md: Markdown) -> str | None:
    """Path of the page relative to docs_dir from Zensical's context; None outside Zensical."""
    try:
        from zensical.extensions.context import ContextPreprocessor
    except ImportError:
        return None
    context = ContextPreprocessor.from_markdown(md)
    return context.page.path if context else None


class _DatePreprocessor(Preprocessor):
    def __init__(self, md: Markdown, docs_dir: str, lookup: DateLookup):
        super().__init__(md)
        self.docs_dir = docs_dir
        self.lookup = lookup

    def run(self, lines: list[str]) -> list[str]:
        path = page_path(self.md)
        if path is None:
            return lines
        return with_date(lines, self.lookup(Path(self.docs_dir) / path))


class LastUpdatedExtension(Extension):
    def __init__(self, **kwargs):
        self.config = {"docs_dir": ["docs", "Directory of the documentation relative to the working directory"]}
        super().__init__(**kwargs)

    def extendMarkdown(self, md: Markdown) -> None:
        # Before html_block (20), so the appended line counts as an HTML block, and after normalization (30)
        lookup = cache(last_commit_date)
        md.preprocessors.register(_DatePreprocessor(md, self.getConfig("docs_dir"), lookup), "rva_last_updated", 25)


def makeExtension(**kwargs) -> LastUpdatedExtension:
    return LastUpdatedExtension(**kwargs)
