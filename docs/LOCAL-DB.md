<!-- =========================================================================
Project : Enoclave - private, end-to-end encrypted web chat
File    : docs/LOCAL-DB.md
Purpose : How to develop and test against a PostgreSQL database on your own
          computer instead of Neon. It works offline and is much faster (no
          trip to a data centre for every query), which makes the automated
          tests several times quicker. Neon stays the production database.
          The easiest route on Windows is the setup script; Docker and a
          manual install are alternatives.
========================================================================== -->
# Local PostgreSQL for development

## Option 1 (recommended on Windows): the setup script
Open PowerShell **as Administrator** (Start menu, type PowerShell, right-click, Run as administrator), then:
```powershell
cd "C:\Users\Enos Omenda\Enoclave\server"
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\setup-local-db.ps1
```
It installs PostgreSQL 16 with `winget` (or just starts it if it is already installed), creates the `enoclave` database, keeps a copy of your Neon connection in `server/.env.neon`, and sets `DATABASE_URL` in `server/.env` to the local database. The service starts by itself after a reboot. To use another password: add `-Password YourPassword`. If you already had PostgreSQL with a different `postgres` password, pass that password the same way.

## Option 2: Docker (only if Docker Desktop is installed)
```powershell
docker run --name enoclave-db -e POSTGRES_PASSWORD=devpass -e POSTGRES_DB=enoclave -p 127.0.0.1:5432:5432 -d postgres:16
```
Then set `DATABASE_URL=postgresql://postgres:devpass@127.0.0.1:5432/enoclave` in `server/.env`. After a reboot: `docker start enoclave-db`.

## Option 3: the graphical installer
Install PostgreSQL 16 from postgresql.org (port 5432, remember the `postgres` password), create the database with `& "C:\Program Files\PostgreSQL\16\bin\createdb.exe" -U postgres enoclave`, then set `DATABASE_URL` as above.

## Switching between local and Neon
Your Neon connection lives in `server/.env.neon` (Git ignores `.env.*`). Back to Neon: `Copy-Item .env.neon .env -Force`. Back to local: run the setup script again, or edit `DATABASE_URL`.

## Checks
- Is the database listening? `Test-NetConnection 127.0.0.1 -Port 5432` must show `TcpTestSucceeded : True`.
- The service is called `postgresql-x64-16`: `Get-Service postgresql*`.
- The database starts empty; the server creates every table by itself on start (migrations).

## Security notes
- The default dev password `devpass` is for THIS computer only. PostgreSQL on Windows accepts password logins only from the local machine by default, but never reuse this password anywhere else.
- Production (Neon) needs `sslmode=verify-full` in its connection string; a local database does not.

<!-- File: docs/LOCAL-DB.md -->
<!-- End of file -->