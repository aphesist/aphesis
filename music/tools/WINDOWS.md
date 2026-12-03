# music · the Windows side

A runbook for setting up the automatic sync on the Windows computer that holds the music library, written so that a
Claude Code session running on that computer can follow it step by step, with the owner at the keyboard. The full
reference for the tool is `README.md` beside this file; this is only the Windows path through it.

What it ends with: a Task Scheduler task named `aphesis music` that starts at every logon, with no window, watches
the library, and about two minutes after files land (or change, or leave) transcodes them, uploads them to the R2
bucket behind `music.aphes.ist` and writes a new `index.json`. The site reads that index, so the songs appear there
by themselves.

## Ground rules (for the session)

- **Keys never go through the chat.** The R2 keys live in rclone's config, outside the repository. If the remote is
  missing, give the owner the `rclone config create` command with placeholders and let them type it in their own
  terminal; never ask for a key, never print rclone's config file, never write a key into a file in the repository.
- **Nothing is deleted from the bucket without the owner saying so.** Always run `--dry-run` first and read what it
  would take down. Never pass `--allow-mass-delete`. If a dry run would remove more than a handful of tracks, stop and
  ask: it almost always means the wrong library folder.
- **The repository's rules apply** (`CLAUDE.md` at its root): work on the `section/music` branch only; write in
  English; every commit is made as the owner alone,
  `git -c user.name=aphesist -c user.email=126630868+aphesist@users.noreply.github.com commit ...`, with no
  `Co-Authored-By` or any line naming an agent, a model or a tool.
- **The Windows parts were written and tested on Linux**, not on a real Windows machine: `--install`, the task's XML,
  running under `pythonw.exe`, no console windows for ffmpeg and rclone. If one of them fails here, fix
  `music/tools/sync.py` (see the last step), not the machine around it.

Commands below are for PowerShell unless they say otherwise. `<library>` is the folder of music,
`<bucket>` the R2 bucket's name, `<repo>` the clone of the repository.

## 1. Find what is already here

The session may be started in the library folder itself, not in the repository. Look for each piece before making
anything:

```powershell
# a clone of the repository (the task will point at its sync.py, so it must stay where it is)
Get-ChildItem $HOME -Recurse -Filter sync.py -ErrorAction SilentlyContinue -Depth 6 |
  Where-Object { $_.FullName -like '*\music\tools\sync.py' } | Select-Object FullName

# what earlier runs left: state.json means a sync already ran on this computer
Get-ChildItem "$HOME\.aphesis-music" -ErrorAction SilentlyContinue
Get-Content "$HOME\.aphesis-music\config.json" -ErrorAction SilentlyContinue

# what the environment already says
$env:APHESIS_MUSIC_LIBRARY; $env:APHESIS_MUSIC_REMOTE
```

- **No `state.json`** while the site already has songs: stop and ask the owner which computer ran the first sync. The
  state is the only record of what is already in the bucket. Without it a sync uploads the whole library again, and
  for the hours that takes, the partial index it publishes every 20 minutes lists only what it has re-uploaded so
  far, so most songs would disappear from the site until it finished. Copy `state.json` (and `config.json`, if there
  is one) from that computer's `.aphesis-music` folder into this one's before going on.
- **No clone**: make one at a lasting place (not Downloads, not a temporary folder):

  ```powershell
  git clone --branch section/music --single-branch https://github.com/aphesist/aphesis.git "$HOME\aphesis"
  ```

- **A clone**: bring it up to date: `git -C <repo> switch section/music; git -C <repo> pull`.
- **The library**: if the session was started in a folder full of music, that is probably it; count what is there
  (`(Get-ChildItem <library> -Recurse -Include *.flac,*.mp3,*.m4a,*.ogg,*.opus,*.wav,*.aiff -File).Count`) and
  confirm the folder with the owner before going on. The library's root must be the same folder as the one the site
  was built from: tracks are known by their path inside it (`Artist/Album/01 track.flac`), so pointing at its parent
  or at one of its folders makes every track look new and the old ones look gone.

## 2. The tools

```powershell
py -3 --version            # 3.9 or newer
ffmpeg -version | Select-Object -First 1
ffprobe -version | Select-Object -First 1
rclone version | Select-Object -First 1
py -3 -c "import sys, os; print(sys.executable); print(os.path.isfile(os.path.join(os.path.dirname(sys.executable), 'pythonw.exe')))"
```

Whatever is missing:

```powershell
winget install Python.Python.3.12 Gyan.FFmpeg Rclone.Rclone
```

then open a new terminal so that PATH has them. The last check must print `True`: the watcher runs under the
`pythonw.exe` beside Python, so that it has no window. The Python from winget or python.org has it; if `sys.executable`
is under `WindowsApps` (the Microsoft Store alias), install the winget one and use `py -3` from then on.
Optional: `py -3 -m pip install mutagen` (reads tags more reliably than ffprobe).

## 3. The remote

```powershell
rclone listremotes         # should list r2:
rclone lsd r2:             # should list the bucket
```

If `r2:` is missing, the owner makes it, in their own terminal, with an R2 API token (Cloudflare dashboard → R2 →
Manage R2 API Tokens → Create API Token, permission *Object Read & Write*, limited to the bucket):

```powershell
rclone config create r2 s3 provider=Cloudflare `
  access_key_id=<ACCESS_KEY_ID> secret_access_key=<SECRET_ACCESS_KEY> `
  endpoint=https://<ACCOUNT_ID>.r2.cloudflarestorage.com acl=private no_check_bucket=true
```

Then make sure the bucket is the one the site reads, by comparing its index with the public one:

```powershell
$here = rclone cat r2:<bucket>/index.json | Out-String | ConvertFrom-Json
$site = Invoke-RestMethod https://music.aphes.ist/index.json
"{0} tracks, {1}  |  site: {2} tracks, {3}" -f $here.stats.tracks, $here.generated, $site.stats.tracks, $site.generated
```

The two lines must match. If they do not, this is not the site's bucket: stop and ask.

## 4. A dry run

From `<repo>`:

```powershell
py -3 music\tools\sync.py --library "<library>" --remote r2:<bucket> --dry-run
```

It writes nothing. Its second line counts what is `new`, `changed` and `removed`; then it says how much would go up
and lists a sample of each. Read it to the owner. Expect `new` to be about the files they added since the last sync,
and few or no removals. Stop and go back to step 1 if:

- it says the library is not there, or that tracks are *held back* (most of the site would go): the folder is wrong;
- `new` is close to the whole library: this computer's `state.json` does not match the bucket (see step 1).

## 5. One sync by hand

```powershell
py -3 music\tools\sync.py --library "<library>" --remote r2:<bucket>
```

Then check that the site sees it:

```powershell
(Invoke-RestMethod https://music.aphes.ist/index.json).stats
```

The track count should have grown by what the dry run called new. Pick one new track's `stream` path from the index
and check that it answers:
`Invoke-WebRequest -UseBasicParsing -Method Head "https://music.aphes.ist/<stream path>" | Select-Object StatusCode`
(200).

## 6. The watcher

```powershell
py -3 music\tools\sync.py --install --library "<library>" --remote r2:<bucket>
```

It checks the tools and the remote again, writes the library and the remote to `~\.aphesis-music\config.json` (no
keys), registers the task `aphesis music` (at logon, as this user, without elevation, no time limit, below-normal
priority) and starts it. Then:

```powershell
schtasks /Query /TN "aphesis music" /V /FO LIST | Select-String "Status|Task To Run|Last Result"
Get-Content "$HOME\.aphesis-music\sync.log" -Tail 20
```

The status should be *Running*, and the log should start with `watching <library> every 15 s` followed by one sync
(the watcher syncs once as it starts). No window should have opened, not even for a moment.

## 7. See it work

1. Ask the owner to drop a new album (or one track) into the library, the way they usually do.
2. Follow the log: `Get-Content "$HOME\.aphesis-music\sync.log" -Wait -Tail 20`. About 15 seconds after the files
   stop changing it notices them, and two minutes after that it syncs them.
3. Check `https://music.aphes.ist/index.json` as in step 5: the new tracks are there.
4. Then the owner signs out and back in (or restarts), and `schtasks /Query` says *Running* again, with a new
   `watching` line in the log.

If anything should be kept off the site, its path inside the library goes on a line of `music\tools\exclude.txt`
(a folder or a pattern works too); the next sync takes it down.

## 8. If something fails

- **`--install` says something is missing**: it names it (a tool not on PATH, no `pythonw.exe`, the remote not
  answering). Fix that and run `--install` again.
- **The task does not start, or stops at once**: `schtasks /Query /TN "aphesis music" /V /FO LIST` (the *Last Result*
  code), the log, and Event Viewer → Applications and Services Logs → Microsoft → Windows → TaskScheduler →
  Operational.
- **A window flashes** during a sync, or **the watcher dies** with something in the log: that is a bug in the Windows
  parts of `sync.py`.

For a bug in `sync.py`: fix it in `<repo>\music\tools\sync.py`, test the fix here (`--dry-run`, a sync by hand, then
`--install` again, which restarts the watcher on the new code), and commit it on `section/music` as the owner, as the
ground rules say, with a message that says what was wrong and what changed. Then push:
`git -C <repo> push origin section/music`. If `README.md` describes the behaviour that changed, update it in the same
commit.

Stopping it for now: `schtasks /End /TN "aphesis music"` (it starts again at the next logon). Removing it:
`py -3 music\tools\sync.py --uninstall` (the config, the state and the log stay; the bucket is not touched).

## 9. The report

At the end, tell the owner:

- the library folder, the remote and the clone's path;
- what the dry run said, and what the sync by hand put up (tracks and size);
- whether the task runs, and the last lines of the log;
- whether the logon test passed;
- anything changed in the repository (commits, with what and why), or that nothing was.
