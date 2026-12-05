<!-- =========================================================================
Project : Enoclave - private, end-to-end encrypted web chat
File    : SECURITY.md
Purpose : How to report a security problem in Enoclave, what is in scope, what is
          already known and documented, and what the reporter can expect. GitHub
          shows this file on the repository's Security tab. The response times
          below are TARGETS the maintainer must be able to keep: edit them to
          match reality before publishing.
========================================================================== -->
# Security policy

## Reporting a vulnerability
Please **do not open a public issue** for a security problem. Use GitHub's private reporting instead: open the repository's **Security** tab and choose **Report a vulnerability**. (The maintainer must enable *Settings, Code security, Private vulnerability reporting* for this to work.)

Please include: what you found, the steps or a small proof of concept to reproduce it, what an attacker could do with it, and the version or commit you tested. Please test only on your own accounts and your own installation: do not access other people's data, and do not run denial-of-service or spam tests against anyone's server.

## What to expect
Targets, not guarantees: an acknowledgement within 7 days, a first assessment within 14 days, and a fix for confirmed critical problems within 30 days. You will be told when it is fixed. Reporters are credited in the fix notes unless they prefer to stay anonymous. There is no bug bounty.

## In scope
The API (`server/`), the web app (`client/`) and the tooling in this repository, including: authentication and sessions, two-factor authentication, access control (who can read which chat, group, file, report or admin function), injection and cross-site scripting, the encryption design and its implementation (key handling, group key distribution, call setup encryption, file encryption), the moderation tools, push notifications, rate limiting and lockout bypasses, and information leaks (including the privacy rules that stop blocks and settings from being detected).

## Out of scope
Problems already documented as known limitations in the README (no forward secrecy yet, metadata visible to the server, one active device per account, web-delivered code, screenshots and copies); social engineering and physical attacks; attacks that need a compromised device or browser; volumetric denial of service; findings about third-party services (browser push services, database hosting, TURN or STUN servers); missing security headers on a server you configured yourself; and automated scanner output without a demonstrated impact.

## Safe harbour
Good-faith research that follows this policy is welcome, and the maintainer will not take action against it.

<!-- File: SECURITY.md -->
<!-- End of file -->