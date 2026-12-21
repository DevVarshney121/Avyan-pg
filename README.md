# Avyan Resident PG & Hostel

React, Vite and Three.js frontend. Six navigation pages and a room detail page with three variants. Internal links use React and browser history. Every HTML page can also open directly. See designs for viewport previews. The splash runs on the initial document load only.

## Run locally

Extract the ZIP first. Open the folder containing package.json in VS Code. Use Node.js 22.12+ and npm. In Terminal run

    npm ci
    npm run dev

Open the local address printed by Vite. For a phone on the same trusted Wi-Fi, run npm run dev -- --host and open the Network address. Use a web server for the HTML files. To check the production build run

    npm run build
    npm run preview

## Before launch

- Phone and WhatsApp use +91 70885 65919. Email links use avyanpg@gmail.com. See src/property.js for links and src/main.jsx for display text. Laptop calls require a registered dialer.
- Submit posts to https://formspree.io/f/meakrdjq. Confirm the notification recipient in your Formspree dashboard. The site's email link does not set this recipient. WhatsApp opens the enquiry draft and the visitor sends it. The two channels are independent. Delivery tests used intercepted requests only. There is no automatic seat confirmation, sign-in backend or payment.
- The Elite is the custom marker label. The supplied Google link is for The Cozy Next PG and Hostel at 28.4779858, 77.5166034. Check this is your intended destination before sharing. The animated neighbourhood is illustrative. Switch to Satellite view for the Google embed. Directions use the supplied coordinates.
- On HTTPS or localhost, the production build registers public/sw.js. Use npm run preview after building. Eligible browsers show a short install invitation. Tap Install to request the native dialog. If offline, a fallback page offers the phone number. Forms, Maps and social links require internet.
- Videos play muted inline when visible and pause offscreen, in a hidden tab or while a dialog is open. See src/Experience.jsx and src/upgrade.css.
- Confirm all sample rates, deposit rules, meal times, menus, amenities and visiting hours. The monthly figures are per resident. Single ₹20,000–22,000, double ₹15,000–16,000 and triple ₹13,500–14,000. First payment includes one month's security. Room electricity is extra. The annual ₹1,80,000 plan is for double sharing and includes electricity.
- Replace sample photos in public/media with real JPGs. Update rooms[].photos in src/property.js using filenames without the extension. The first image is the cover. Replace single.mp4, twin.mp4, triple.mp4 and tour.mp4 with actual footage. Current videos are photo previews. Gallery photos use ["filename", "Caption"] and videos use ["poster", "Title", "video.mp4"]. Stock photo links are in PHOTO-SOURCES.txt. The 3D room is illustrative. Replace room.glb and room-poster.png together and check framing in src/Tour.jsx.
- Page content and forms live in src/main.jsx. Check HTML page titles and descriptions if rebranding. Run npm run build after every change.

## Nearby directory

src/nearby.js has sample destinations. Verify names and areas locally. Directions open Google Maps from the hostel address. The satellite embed loads on request. Search and filters work without an API key.

To connect your server, copy .env.example to .env.local and set VITE_NEARBY_URL to your own HTTPS endpoint. Allow your website origin. Restart Vite or rebuild. GET must return JSON like this illustrative response

    {"places":[{"category":"Colleges","name":"Example College","area":"Greater Noida","km":3.2,"minutes":12}]}

Supported categories are Colleges, Metro, Markets and Hospitals. Optional fields are placeId (Google place ID), km and minutes (numbers). Return a complete list. Failures fall back to local data. Fetch live Places and Routes on your server. Keep credentials there. VITE_ values are public. No live data service or usage billing is set up here.

## Deploy

- Vercel — import the folder containing package.json from your repository. Use Vite, npm run build and output directory dist. Set the optional directory URL in project environment variables. Keep the HTML routes intact.
- Hostinger — upload the contents of dist into public_html for your domain. index.html must sit directly in public_html. Use HTTPS. Only host the built files.
- Test WhatsApp delivery, phone calls, the exact map pin and real media on mobile before advertising. This frontend has not been load-tested for high traffic.
