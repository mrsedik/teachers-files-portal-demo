# Teachers files portal

A two-screen web portal for a school print room. Teachers open a link, upload the file they need
printed and say how many copies; the office sees every request in one dashboard with the day's
copy total per grade, marks files as printed and exports the list to Excel.

**[Live demo](https://mrsedik.github.io/teachers-files-portal-demo/)** — sample data, admin password `demo1234`.

![Upload form](screenshots/01-upload-form.png)

## The problem it solves

In a school where twenty teachers send printing through WhatsApp, the office loses track: which
file, which class, how many copies, and what has already been printed. Files arrive in the middle
of the night, and the daily copy count is guessed at the end of the day.

This portal replaces the message thread with a form and a queue. The teacher picks their name, the
grade and the subject, sets the copy count and uploads the file. The office gets one list, a
running total of copies for the day, and a printed/not-printed state per request.

## What is in it

**Teacher side** — a public form, no login: teacher, grade (FS1–Year 4), subject (14 subjects),
copy count, file upload with drag and drop, optional note. Submitting returns a reference code.

**Office side** — password protected dashboard:

| Block | What it shows |
| --- | --- |
| Counters | Files today, copies requested today, still waiting to print, total files |
| Queue | Every upload with teacher, grade, subject, file, copies, time and status, filterable by period, grade, subject, status and free text |
| Mark printed | One button per row, and the counter moves with it |
| Daily distribution | Copies per grade for the day, with a total row |
| Export | The filtered list as a CSV that opens correctly in Excel (UTF-8 with BOM) |

![Office dashboard](screenshots/03-office-dashboard.png)

## How it is built

- Plain HTML, CSS and JavaScript — no framework, no build step.
- Data lives in the browser's `localStorage`, so the demo runs from static files on any host.
- In the production build the same screens talk to a Google Apps Script web app: files go to a
  Drive folder, the copy counts go to a Sheet, and the control panel sits behind a code.

## This is a demo build

- The records you see are generated in your own browser the first time you open the page. No real
  teacher, school or pupil data is in this repository, and nothing here connects to Drive, Sheets,
  a database or any API.
- "ابدأ من جديد" on the demo bar clears the browser data and re-seeds the sample list.
- Uploads in the demo stay on the visitor's device; files larger than 300 KB keep only their name
  and size so the browser storage is not filled up.
- The paid build adds the licence layer (trial, then an activation code per device).

## Run it locally

Serve the folder with any static server and open it in a browser:

```bash
python3 -m http.server 8000
```

## Pricing

**6,000 EGP** for one school: the upload form for the teachers, the print-room dashboard with the
daily copy totals, CSV export, the Google Drive/Sheets setup and a training session for the office.
The clean source template is sold separately for $19 ($49 with setup help).


## Licence

Published as a portfolio demo. Not licensed for resale or redistribution.

Contact: [Mohamed Sedik](https://www.linkedin.com/in/mohamed-sedik-68984b297/)
