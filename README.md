# 🌿 LeafLens AI

**Smart Agriculture Platform for Disease Awareness & Plant Care**

Helping farmers grow smarter.

LeafLens AI is a plant health platform concept: search a crop, browse its disease library,
run a (simulated) leaf disease detector, and chat with a plant-care assistant — all in one
polished, responsive interface.

## Features

- 🌱 **Plant Library** — 7 crops with growing season, water, temperature, soil, fertilizer, and life-cycle info
- 🦠 **Disease Library** — 14 diseases with searchable symptoms, treatment, and prevention
- 📷 **Disease Detector** — drag-and-drop image upload with a simulated scan sequence and confidence score
- 🤖 **Plant Assistant** — keyword-matched chat for common plant-care questions
- 📞 **Contact** — simple message form
- 🌙 **Dark / light mode**, fully responsive layout

## Tech Stack

- React 18 + Vite
- Tailwind CSS (utility layer, alongside custom CSS variables for theming)
- lucide-react for icons

## Getting Started

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually `http://localhost:5173`).

To build for production:

```bash
npm run build
npm run preview
```

## Project Structure

```
leaflens-ai/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── main.jsx      # React entry point
    ├── App.jsx       # All pages, components, and demo data
    └── index.css     # Tailwind directives + base reset
```

Everything currently lives in `App.jsx` for simplicity — plant data, disease data, the chatbot
knowledge base, and all page components. As the project grows, these are natural places to split
into `src/data/`, `src/components/`, and `src/pages/`.

## Future Upgrades

The detector and assistant are demo logic today, but built so a real backend can slot in without
UI changes:

- Replace `analyze()` in the Detector page with a call to a real image-classification model (e.g. TensorFlow.js or a hosted API)
- Replace `answerChat()` in the Assistant page with a call to an LLM API (e.g. Gemini or Claude)
- Add a Node/Express backend for user accounts, scan history, and a real disease database
- Wire up the contact form to an actual email/notification service

## License

This project is free to use and adapt for portfolio or learning purposes.
