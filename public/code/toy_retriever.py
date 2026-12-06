DOCS = [
    {"id": "REQ-AUTH", "version": "1.4", "status": "approved",
     "text": "Users sign up with email and password. Social login is excluded from release 1."},
    {"id": "REQ-AUTH", "version": "1.2", "status": "superseded",
     "text": "Users may sign up with Google or email."},
    {"id": "REQ-TASKS", "version": "1.0", "status": "approved",
     "text": "Each task has a title, an assignee and a due date."},
]

def words(s: str) -> set[str]:
    return {w.strip(".,?").lower() for w in s.split()}

def retrieve(query: str, k: int = 1) -> list[dict]:
    live = [d for d in DOCS if d["status"] == "approved"]      # never serve drafts or old versions
    scored = sorted(live, key=lambda d: len(words(query) & words(d["text"])), reverse=True)
    return scored[:k]

for d in retrieve("Can users sign up with Google?"):
    print(f'{d["id"]} v{d["version"]}: {d["text"]}')
