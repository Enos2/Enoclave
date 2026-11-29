<!-- =========================================================================
Project : Enoclave - private, end-to-end encrypted web chat
File    : docs/LOCAL-DB.md
Purpose : How to develop and test against a PostgreSQL database on your own
          computer instead of Neon. It works offline and is much faster (no
          trip to a data centre for every query), which makes the automated
          tests several times quicker. Neon stays the production database.
========================================================================== -->
# Local PostgreSQL for development

## Option 1: Docker (two commands)
```powershell
docker run --name enoclave-db -e POSTGRES_PASSWORD=devpass -e POSTGRES_DB=enoclave -p 127.0.0.1:5432:5432 -d postgres:16
```
Then set `DATABASE_URL=postgresql://postgres:devpass@127.0.0.1:5432/enoclave` in `server/.env`. After a reboot: `docker start enoclave-db`.

## Option 2: the Windows installer
1. Download PostgreSQL 16 from postgresql.org and install it (keep port 5432, remember the password you set for the `postgres` user).
2. Create the database: `& "C:\Program Files\PostgreSQL\16\bin\createdb.exe" -U postgres enoclave`
3. Set `DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@127.0.0.1:5432/enoclave` in `server/.env`.

## Switching between local and Neon
Keep your Neon string in `server/.env.neon` (Git ignores `.env.*`). To go back: `Copy-Item .env.neon .env -Force`.

## Notes
- The database starts empty; the server creates every table by itself on start (migrations).
- Never use the weak `devpass` password for anything reachable from a network. The Docker command above binds to 127.0.0.1 so only this computer can connect.
- Production (Neon) needs `sslmode=verify-full` in its connection string; a local database does not.

<!-- File: docs/LOCAL-DB.md -->
<!-- End of file -->