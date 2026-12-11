# Shared-file owners

One writer per shared file. Others ask the owner with `uak msg ID --kind request`. Patterns are relative, with no spaces; directories end in `/`.
An owner is not a prerequisite for everyone: consumers work on published contracts and mocks. To transfer ownership, open a PR to main.

| Pattern | Owner task |
|---|---|
| package.json | ATI-001 |
| package-lock.json | ATI-001 |
| next.config.ts | ATI-001 |
| vercel.json | ATI-001 |
| src/lib/types.ts | ATI-001 |
| src/lib/supabase/ | ATI-001 |
| src/lib/fakes/ | ATI-001 |
| supabase/migrations/ | ATI-001 |
| src/app/layout.tsx | ATI-002 |
| src/app/globals.css | ATI-002 |
| src/components/ui/ | ATI-002 |
| web/DESIGN.md | ATI-002 |
| .uak/PROJECT.md | ATI-001 |
