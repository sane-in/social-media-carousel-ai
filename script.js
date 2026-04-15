let currentFormat = 'square';
let currentSlides = [];

// 🎨 Gradients
const gradients = [
  "linear-gradient(135deg, #ff7e5f, #feb47b)",
  "linear-gradient(135deg, #6a11cb, #2575fc)",
  "linear-gradient(135deg, #00c6ff, #0072ff)",
  "linear-gradient(135deg, #f7971e, #ffd200)",
  "linear-gradient(135deg, #43e97b, #38f9d7)"
];

// 😀 Emoji sets
const emojiSets = [
  "🎯🔥✨",
  "💡📚🧠",
  "🧠⚡📖",
  "📈🚀🎓",
  "✨👨‍👩‍👧📘"
];

// 📐 Format toggle
function setFormat(format) {
  currentFormat = format;
  document.querySelectorAll('.format-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.format === format);
  });

  if (currentSlides.length > 0) {
    renderSlides(currentSlides);
  }
}

// 🚀 Generate Carousel
async function generateCarousel() {
  const idea = document.getElementById("ideaInput").value.trim();
  const outputDiv = document.getElementById("output");

  if (!idea) {
    outputDiv.innerHTML = `<div class="error">⚠️ Enter idea first</div>`;
    return;
  }

  outputDiv.innerHTML = `<div class="loading">Generating...</div>`;

  try {
    const res = await fetch("http://localhost:5000/api/generate", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ idea })
    });

    const text = await res.text();
    console.log("RAW RESPONSE:", text);

    if (!text || text.trim() === "") {
      throw new Error("Empty response from server");
    }

    if (text.startsWith("<!DOCTYPE")) {
      throw new Error("Backend not connected properly");
    }

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error("Invalid JSON from server");
    }

    if (!data.slides || !Array.isArray(data.slides)) {
      throw new Error("Slides not found in response");
    }

    currentSlides = data.slides;
    renderSlides(currentSlides);

  } catch (err) {
    outputDiv.innerHTML = `<div class="error">❌ ${err.message}</div>`;
  }
}

// 🎨 Render Slides
function renderSlides(slides) {
  const outputDiv = document.getElementById("output");
  const isStory = currentFormat === 'story';

  let html = `
    <div class="slides-header">
      <h3>🎉 Your Carousel (${slides.length} slides)</h3>
      <button class="download-all-btn" onclick="downloadAll()">⬇ Download All</button>
    </div>

    <div class="slides-container">
  `;

  slides.forEach((slide, index) => {

    const slideClass = isStory ? 'slide story' : 'slide square';
    const bg = gradients[index % gradients.length];
    const emojis = emojiSets[index % emojiSets.length];

    html += `
      <div class="slide-wrapper">

        <div class="${slideClass}" id="slide-${index}" style="background:${bg}">
          <div class="slide-inner">

            <div class="slide-top">
              <span class="slide-emoji">${emojis}</span>
              <span class="slide-num">${index + 1} / ${slides.length}</span>
            </div>

            <div class="slide-content">
              <div class="slide-headline" contenteditable="true">${slide.headline}</div>
              <div class="slide-body" contenteditable="true">${slide.body}</div>
            </div>

            <div class="slide-brand">✦ Cuemath</div>

          </div>
        </div>

        <div class="slide-actions">
          <button class="action-btn" onclick="regenerateSlide(${index})">🔄 Regenerate</button>
          <button class="action-btn" onclick="downloadSlide(${index})">⬇ Download</button>
        </div>

      </div>
    `;
  });

  html += `</div>`;
  outputDiv.innerHTML = html;
}

// 🔄 Regenerate Slide
async function regenerateSlide(index) {
  const idea = document.getElementById("ideaInput").value.trim();

  try {
    const res = await fetch("http://localhost:5000/api/regenerate", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        idea,
        slideNum: index + 1
      })
    });

    const text = await res.text();
    console.log("REGEN RESPONSE:", text);

    if (!text || text.trim() === "") {
      throw new Error("Empty response");
    }

    if (text.startsWith("<!DOCTYPE")) {
      throw new Error("Backend route not found");
    }

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error("Invalid JSON");
    }

    if (!data.slide) {
      throw new Error("Slide missing");
    }

    currentSlides[index] = data.slide;

    renderSlides(currentSlides);

  } catch (err) {
    alert("❌ " + err.message);
  }
}

// ⬇ Download one
async function downloadSlide(index) {
  const slideEl = document.getElementById(`slide-${index}`);
  const canvas = await html2canvas(slideEl, { scale: 2 });

  const link = document.createElement("a");
  link.download = `slide-${index + 1}.png`;
  link.href = canvas.toDataURL();
  link.click();
}

// ⬇ Download all
async function downloadAll() {
  for (let i = 0; i < currentSlides.length; i++) {
    await downloadSlide(i);
    await new Promise(r => setTimeout(r, 600));
  }
}