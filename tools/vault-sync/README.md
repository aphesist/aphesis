# vault-sync

Keeps three vault folders in step with the content service (content-api.aphes.ist), both ways:

| vault folder | kind | file name | body |
| --- | --- | --- | --- |
| `aphes.ist/codex - archive` | posts (archive) | `<slug>.md` | the post, its `[^id]: text` lines are its notes |
| `aphes.ist/liber - book` | books (book) | `<slug>.md` | the note (paragraphs) |
| `me.aphes.ist/notes` | notes (garden, folia) | `<id>.md` | the note's text |

The front matter is the entry's fields (see the `_example-*.md` files in each folder: copy one to start an entry).
Files whose names start with `_` are never synced.

## Setup (once)

1. Make the token. The Worker needs the same value as a secret (see below). Keep the file private:

   ```bash
   mkdir -p ~/.config/aphesis-vault && umask 077 && openssl rand -base64 36 > ~/.config/aphesis-vault/token
   chmod 600 ~/.config/aphesis-vault/token
   ```

2. Deploy the backend change (branch `vault-sync-backend`, after review), then set the secret. This is a Cloudflare
   change: run it yourself, or approve it first:

   ```bash
   # on the backend deploy, from the GitHub repository secret CONTENT_VAULT_SYNC_TOKEN, which holds the same value:
   gh secret set CONTENT_VAULT_SYNC_TOKEN < ~/.config/aphesis-vault/token
   ```

   The Worker reads it as `VAULT_SYNC_TOKEN` (the deploy maps it, see `backend/services.json`). Without the secret the
   token path refuses everything, so the change is inert until you set it.

## Use

```bash
node tools/vault-sync/sync.mjs --dry-run           # show what would change on each side; writes nothing
node tools/vault-sync/sync.mjs                      # apply
node tools/vault-sync/sync.mjs --public --dry-run  # no token: read the published entries only (pull-only)
node tools/vault-sync/sync.mjs resolve posts/my-post local   # keep the file, push it next sync
node tools/vault-sync/sync.mjs resolve posts/my-post site    # take the site's version into the file
```

Options: `--only pull|push`, `--kind posts,books`, `--delete-remote`, `--vault DIR`, `--api URL`.

## What each case does

- **Changed here only**: pushed (PUT). A change to `published` calls publish or unpublish. New files are created as
  drafts unless `published: true`.
- **Changed on the site only**: pulled, the file is rewritten in the canonical form.
- **Changed on both, differently**: nothing is written. The site's version goes to `_conflicts/<addr>.site.md`, and
  the entry waits. Resolve as above, then sync.
- **File deleted here**: restored on the next sync (nothing is deleted on the site). Only `--delete-remote` deletes it
  on the site, and only if the site's copy is unchanged since the last sync.
- **Entry removed on the site**: its file moves to `_trash/` (never deleted), unless it had changes here, which makes a
  conflict.
- **A file that does not parse**: left alone and reported. It is never restored over.

Pictures (a book's `picture`, a post's `figures`) are passed through as the keys the desk gave them. Uploading new
pictures from the vault is not in this version.

State lives outside the vault, in `~/.local/state/aphesis-vault/state.json` (what both sides last agreed on). Deleting
it makes the next sync treat every entry as new, so run `--dry-run` first.

## Undo

- Revert the vault: the files are in Syncthing's history and in `_trash/`. Entries pulled over a file are the site's
  versions; the previous text is in `_conflicts/` if there was a conflict.
- Stop the sync: `systemctl --user disable --now vault-sync.timer`.
- Revoke the token: set a new `CONTENT_VAULT_SYNC_TOKEN` (or remove the secret). The Worker refuses the old one at once.
- Revert the backend: `git revert` the `vault-sync-backend` commit, then deploy.

## Scheduling

Run by hand, or on a timer. The timer units are in `systemd/` (copy them to `~/.config/systemd/user/`):

```bash
mkdir -p ~/.config/systemd/user && cp tools/vault-sync/systemd/vault-sync.* ~/.config/systemd/user/
systemctl --user daemon-reload && systemctl --user enable --now vault-sync.timer
```

Publishing needs no site rebuild: the archive, the book and the garden read the service in the browser as they open.
The garden's build also bakes a snapshot of the notes; the page prefers the live service, so the snapshot only matters
when the service does not answer.

## On Windows (the always-on desktop)

The sync should run on one machine only, the one that stays on. On Windows:

- the checkout: `git clone --branch vault-sync https://github.com/aphesist/aphesis.git %USERPROFILE%\repos\aphesis`;
- the token: `%USERPROFILE%\.config\aphesis-vault\token`, kept private by its ACL instead of a mode:
  `icacls token /inheritance:r /grant:r "%USERNAME%:F"`;
- the state: `%USERPROFILE%\.local\state\aphesis-vault\state.json`, and the log next to it, `sync.log`;
- the schedule: a task, `aphesis vault-sync`, every 15 minutes while you are signed in, started through
  `%USERPROFILE%\.config\aphesis-vault\run.vbs` so no window opens.

Stop it with `Disable-ScheduledTask -TaskName 'aphesis vault-sync'`, remove it with
`Unregister-ScheduledTask -TaskName 'aphesis vault-sync'`.

## Tests

```bash
node --test tools/vault-sync/format.test.mjs
```
