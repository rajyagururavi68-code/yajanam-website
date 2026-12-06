# Yajanam website: rules for every change

Live site: https://www.yajanam.com (GitHub Pages, deployed from `main`, root folder).
Plain static site: no build step. Everything on `main` goes live within 1–2 minutes.

## Workflow
- Make the change, test it in a browser (Playwright, `python3 -m http.server`), check there are no console errors and that the phone width (390px) does not scroll sideways.
- Commit to `main` only when the owner has asked for the change; one clear commit per request.
- Browsers keep old copies of the scripts: in `index.html` every `<script src="….js?v=…">` carries a version; change `?v=` on every commit that changes a `.js` file.
- Never remove `CNAME`, `.nojekyll`, `robots.txt` or `sitemap.xml`.

## Files
- `index.html`: all pages (hash routes `#home`, `#panchang`, `#suvichar`, `#kundali` …), all CSS, the off-screen PNG cards `#card`, `#scard`, `#kcard`.
- `app.js`: logic (panchang, PNG/PDF export, suvichar, kundali, guna milan, back button).
- `astro.js`: sun/moon/planet maths (Lahiri ayanamsa). `data.js`, `data2.js`: names, texts, phone numbers. `suvichar.js`: daily thoughts. `milan.js`: guna milan tables. `cities.js`: every Indian town of 50,000+, all of Gujarat and the tirthas, grouped by state (`Y.states`), with a search box over each city list. `jyotish.js` (`JY`): kundali analysis on the kundali page: D1, D9, Chandra, Bhava chalit, D10, D7, D12 charts; 24 yogas after BPHS, Phaladeepika, Saravali, Brihat Jataka, Jataka Parijata, Brihat Samhita; Laghu Parashari functional benefics/malefics; prashna kundali button (Prashna Marga) (Raj, Dhana, Lakshmi and Business yogas highlighted in their own gold column); 12 areas of life; remedies (mantra, puja, daan, Lal Kitab, gemstone, lucky day/colour/direction); the question PNG (`kqcardHTML`) answers one yoga or area for the person who asked. `sanskar.js`: 16 sanskars, dosh nivaran pujas, extra services, menu text.
- Vivah and vastu muhurat of the year (`#shubh`, `muYear()` in `app.js`): computed from Muhurta Chintamani rules on drik panchang values. Never claim a date comes from a named printed panchang unless the owner has supplied that panchang's list.
- `app.js` is wrapped in one block `{ … }`: its `const`/`let` are not global, so new code that needs them goes inside `app.js`.
- Kundali PDF (`makeKPdf()` in `app.js`, buttons `#kPdf` / `#kWaPdf`): full kundali on A4 pages (birth details, all charts, dasha, yogas, functional planets, 12 areas, remedies, guidance), Acharya ji's photo and logo on page 1, India-only or UK-only numbers on every page. Phaladesh (`phal.js`, `phalBlocks` in `app.js`): lagna phal, the bhava phal of all nine grahas (Phaladeepika ch. 8) with strength, and the phal of the running mahadasha, antardasha and the next antardasha (BPHS, Laghu Parashari); every text is in hi/en/gu/mr inside `phal.js`. The kundali page and PDF list every mahadasha with all its antardashas, and the pratyantar dashas of the running antardasha (`allAntar`, `subDasha`, `dashaBlocks`). Kundali outputs (PDF, PNGs, WhatsApp text) also come in Marathi: `marathi.js` turns the Hindi output into Marathi phrase by phrase (`Y.mr`); add a pair there for every new Hindi sentence in the kundali texts.
- Granthalaya (`#granth`, owner only, link only in the owner's menu): texts in `granth/*.txt` (base64) are AES-GCM encrypted with a key from the owner's password (PBKDF2-SHA256 300000, salt `yajanam.com/granth`); the key is saved on his device at login (`yj-gk`). Only free / public-domain texts (sources named in each book). Printed modern books (Karmakand Pradeep, etc.) are never copied into the repo: he adds his own PDFs under "मेरी पुस्तकें", kept only in that browser (IndexedDB). The plaintext JSON and the build scripts are not in the repo; a new book needs the password to encrypt. The reader has a header with Acharya ji's photo, name and the logo; "इस अध्याय का PDF" / "पूरी पुस्तक का PDF" (`makeGrPdf`) use the same A4 pager as the kundali PDF (`pdfFromBlocks`), with the India or UK numbers.
- `vendor/`: html2canvas, jsPDF. `img/`: Acharya ji's photos and the logo (logo 4: diya in a mandala).

## Owner's standing rules
- Kundali / guna milan, muhurat, the shubh-muhurat lists and the granthalaya are for Acharya ji only: on the public site (`body.pub`) these pages show only a contact card. Panchang and suvichar are public for today only (the page moves to the new day by itself), with no date/time controls, no other days and no downloads; the home page shows today's panchang too. Owner mode: inside his private Claude artifact (`window.claude` exists), or on the website after he logs in with his password ("🔑 आचार्य जी लॉगिन" in the footer and on the locked pages; only its PBKDF2 hash `OWNH` is in `app.js`, never the password itself; login is remembered on that device until "लॉग आउट").
- Languages: Hindi, English and Gujarati, all three, always (kundali outputs also Marathi).
- Light colours only (ivory, cream, white, gold lines). No maroon or dark backgrounds.
- Phone numbers are in `data.js` (`Y.phones`): UK +44 7438 119103, India +91 97309 31199, India (2nd) +91 84466 77999.
  A PNG/text for India carries only the Indian numbers, a PNG/text for the UK only the UK number. Never mix them.
- The kundali PNG (`#kcard`, also guna milan / question / muhurat), every kundali and granth PDF page, and the kundali result / granthalaya reader on the site carry the Yajanam logo and name as a light watermark (`img/yj-wm.png`, CSS `::before` in `index.html`); new kundali/granth outputs must carry it too. The owner asked NOT to put it on the panchang PNG/PDF or the suvichar PNG: those already carry his photo behind.
- Every PNG shows Acharya ji's photo (big, in the gold arch frame `.gph`) on one side and the logo with "यजनम्" on the other, and `www.yajanam.com` in the footer.
- Each weekday has its own light colour on the PNG cards (`DAYC` in `app.js`).
- Every shloka, chaupai or doha in the suvichar has its meaning (अर्थ).
- Kundali and guna milan follow Parashara (BPHS) and Phaladeepika, with Saravali, Jataka Parijata, Laghu Parashari, Brihat Samhita, Muhurta Chintamani and Prashna Marga. Bhrigu Samhita cannot be computed (personal leaves read by Acharya ji); never claim the site reads it.
- About Acharya ji: Vedic karmakand studied at Nashik; Jyotish at Kashi (Banaras) and Ujjain; experienced, simple, sattvic.
