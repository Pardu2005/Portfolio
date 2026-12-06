# Pavan Prasanna SaiTeja Surampalli - Portfolio

A modern, dark-themed developer portfolio with smooth animations, draggable project cards, and a working contact form.

## 🚀 Features

- **Pure Dark Theme** - Elegant black & white with cyan accent
- **Draggable Project Cards** - Interactive cards around profile (desktop)
- **Static Profile Photo** - Professional headshot in hero
- **Working Contact Form** - Sends emails via EmailJS
- **Live Project Links** - TRON, BUJJI, AI Interview Coach
- **Smooth Animations** - Typewriter, counters, scroll reveals, particles
- **Fully Responsive** - Mobile-first, works on all devices
- **No Framework** - Vanilla HTML, CSS, JavaScript

## 📁 Structure

```
portfolio/
├── index.html          # Main HTML
├── styles.css          # All styles (responsive, animations)
├── script.js           # Interactions, EmailJS, animations
├── me.jpeg             # Profile photo
├── render.yaml         # Render.com deployment config
├── server.py           # Local dev server
└── .gitignore
```

## 🛠 Local Development

```bash
cd portfolio
python server.py
# Opens http://localhost:8000
```

## 🌐 Deploy to Render.com

### Option 1: Blueprint (Recommended)
1. Push to GitHub
2. Go to [Render Dashboard](https://dashboard.render.com)
3. Click **"New +"** → **"Blueprint"**
4. Connect your repo
5. Render auto-detects `render.yaml` and deploys

### Option 2: Static Site
1. Push to GitHub
2. New **Static Site**
3. Connect repo
4. Settings:
   - **Build Command**: (leave empty)
   - **Publish Directory**: `./`
5. Deploy

## 📧 Contact Form Setup (EmailJS)

1. Create account at [EmailJS](https://www.emailjs.com/)
2. Add **Gmail Service** → Get `serviceId`
3. Create **Template** with variables: `from_name`, `from_email`, `subject`, `message` → Get `templateId`
4. Get **Public Key** from Account → API Keys
5. Update `script.js` lines 508-510:
```javascript
const EMAILJS_CONFIG = {
  publicKey: 'YOUR_PUBLIC_KEY',
  serviceId: 'YOUR_SERVICE_ID',
  templateId: 'YOUR_TEMPLATE_ID'
};
```

## 🎨 Customization

### Colors (in `styles.css` :root)
```css
--accent: #00d4ff;        /* Primary cyan */
--accent-gold: #ffbf00;   /* Gold accent */
--bg-primary: #000000;    /* Pure black */
```

### Profile Photo
Replace `me.jpeg` with your photo (square aspect ratio recommended)

### Projects
Edit the project cards in `index.html` (lines ~340-485)

## 📱 Mobile Optimizations

- Touch-friendly tap targets (min 44px)
- No hover-only interactions
- Responsive typography scaling
- Stacked layouts on mobile
- Disabled custom cursor on touch devices
- Form inputs use 16px font (prevents iOS zoom)
- Floating cards become static stack on small screens

## 📄 License

MIT License - Feel free to use as template for your own portfolio.

---

**Built with vanilla HTML, CSS & JavaScript**  
*No frameworks, no build step, just pure web technologies*