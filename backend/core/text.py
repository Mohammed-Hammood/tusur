import markdown
import nh3

_ATTRIBUTES = {tag: set(attrs) for tag, attrs in nh3.ALLOWED_ATTRIBUTES.items()}
_ATTRIBUTES["a"] = _ATTRIBUTES.get("a", set()) | {"title"}
_ATTRIBUTES["img"] = _ATTRIBUTES.get("img", set()) | {"title"}
# `toc` gives headings an id (for links to a section), `fenced_code` gives code blocks a language class.
for _heading in ("h1", "h2", "h3", "h4", "h5", "h6"):
    _ATTRIBUTES[_heading] = {"id"}
_ATTRIBUTES["code"] = {"class"}


def render_markdown(content: str) -> str:
    """Markdown to HTML that is safe to put in the page as is (scripts, event handlers, js: links removed)."""
    html = markdown.markdown(content, extensions=["fenced_code", "tables", "toc", "nl2br"])
    return nh3.clean(html, attributes=_ATTRIBUTES, url_schemes={"http", "https", "mailto"})
