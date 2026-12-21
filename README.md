# Avyan Resident PG & Hostel

React, Vite and Three.js frontend. Six navigation pages and a room detail page with three variants. Open designs/Mobile and designs/Desktop for full screenshots. The fixed bottom navigation is moved to the end in long mobile screenshots.

## Run locally

Extract the ZIP first. Open the folder containing package.json in VS Code. Use Node.js 22.12+ and npm. In Terminal run

    npm ci
    npm run dev

Open the local address printed by Vite. For a phone on the same trusted Wi-Fi, run npm run dev -- --host and open the Network address. Use a web server for the HTML files. To check the production build run

    npm run build
    npm run preview

## Before launch

- Edit src/property.js. Set pg.phone to the hostel WhatsApp number with country code and digits only (91 followed by ten digits for India). Replace hello@avyan.example. Check the G-27 Alpha II address and Google Maps pin on site. The illustrated map is a guide.
- With no phone, the forms create a local preview. With a phone, users review the draft and send it themselves on WhatsApp. No database, automatic call, confirmed reservation, authentication or payment is included. Sign in is a future feature.
- Confirm all sample rates, deposit rules, meal times, menus, amenities and visiting hours. The monthly figures are per resident. Single ₹20,000–22,000, double ₹15,000–16,000 and triple ₹13,500–14,000. First payment includes one month's security. Room electricity is extra. The annual ₹1,80,000 plan is for double sharing and includes electricity.
- Replace sample photos in public/media with real JPGs. Update rooms[].photos in src/property.js using filenames without the extension. The first image is the cover. Replace single.mp4, twin.mp4, triple.mp4 and tour.mp4 with actual footage. Current videos are photo previews. Gallery photos use ["filename", "Caption"] and videos use ["poster", "Title", "video.mp4"]. Stock photo links are in PHOTO-SOURCES.txt. The 3D room is illustrative. Replace room.glb and room-poster.png together and check framing in src/Tour.jsx.
- Page content and forms live in src/main.jsx. Check HTML page titles and descriptions if rebranding. Run npm run build after every change.

## Nearby directory

src/nearby.js has sample destinations. Verify names and areas locally. Directions open Google Maps from the hostel address. The map loads on request. Search and filters work without an API key.

To connect your server, copy .env.example to .env.local and set VITE_NEARBY_URL to your own HTTPS endpoint. Allow your website origin. Restart Vite or rebuild. GET must return JSON like this illustrative response

    {"places":[{"category":"Colleges","name":"Example College","area":"Greater Noida","km":3.2,"minutes":12}]}

Supported categories are Colleges, Metro, Markets and Hospitals. Optional fields are placeId (Google place ID), km and minutes (numbers). Return a complete list. Failures fall back to local data. Fetch live Places and Routes on your server. Keep credentials there. VITE_ values are public. No live data service or usage billing is set up here.

## Deploy

- Vercel — import the folder containing package.json from your repository. Use Vite, npm run build and output directory dist. Set the optional directory URL in project environment variables. Keep the HTML routes intact.
- Hostinger — upload the contents of dist into public_html for your domain. index.html must sit directly in public_html. Use HTTPS. Only host the built files.
- Test WhatsApp delivery, phone calls, the exact map pin and real media on mobile before advertising. This frontend has not been load-tested for high traffic.
