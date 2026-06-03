// Elements selection
const imgBox = document.querySelector(".img-box");
const img = document.getElementById("img");
const uploadImg = document.getElementById("upload");

const download = document.getElementById("download");
const preview = document.getElementById("preview");
const reset = document.getElementById("reset");
const rotate = document.getElementById("rotate");

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let rotation = 0;

// Filters controls
const controls = {
    saturate: document.getElementById("saturate"),
    contrast: document.getElementById("contrast"),
    brightness: document.getElementById("brightness"),
    sepia: document.getElementById("sepia"),
    grayscale: document.getElementById("grayscale"),
    blur: document.getElementById("blur"),
    hueRotate: document.getElementById("hue-rotate"),
};

const filters = document.querySelectorAll(".filters input");

// Hide controls on page load
window.addEventListener("load", () => {
    download.style.display = "none";
    reset.style.display = "none";
    preview.style.display = "none";
    rotate.style.display = "none";
    imgBox.style.display = "none";
});

// Reset all filters to default values
function resetFilters() {
    controls.saturate.value = 100;
    controls.contrast.value = 100;
    controls.brightness.value = 100;
    controls.sepia.value = 0;
    controls.grayscale.value = 0;
    controls.blur.value = 0;
    controls.hueRotate.value = 0;
    rotation = 0;
}

// Apply filters and rotation to the image
function applyFilters() {
    if (!canvas.width || !canvas.height) return;

    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.filter = `
        saturate(${controls.saturate.value}%)
        contrast(${controls.contrast.value}%)
        brightness(${controls.brightness.value}%)
        sepia(${controls.sepia.value}%)
        grayscale(${controls.grayscale.value})
        blur(${controls.blur.value}px)
        hue-rotate(${controls.hueRotate.value}deg)
    `;

    const rad = (rotation * Math.PI) / 180;

    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(rad);

    const w = img.naturalWidth;
    const h = img.naturalHeight;

    ctx.drawImage(img, -w / 2, -h / 2, w, h);

    ctx.restore();
}

// Handle image upload
uploadImg.addEventListener("change", () => {
    const file = uploadImg.files[0];

    if (!file) return;

    resetFilters();

    download.style.display = "block";
    preview.style.display = "block";
    reset.style.display = "block";
    rotate.style.display = "block";
    imgBox.style.display = "block";

    img.src = URL.createObjectURL(file);

    img.onload = () => {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;

        applyFilters();

        img.style.display = "none";
    };
});

// Add event listeners to filters
filters.forEach((filter) => {
    filter.addEventListener("input", applyFilters);
});

// Reset filters and rotation
reset.addEventListener("click", () => {
    resetFilters();
    applyFilters();
});

// Update canvas size on window resize
function updateCanvasSize() {
    if (rotation === 90 || rotation === 270) {
        canvas.width = img.naturalHeight;
        canvas.height = img.naturalWidth;
    } else {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
    }
}

// Rotate image by 90 degrees
rotate.addEventListener("click", () => {
    if (!img.src) return;

    rotation = (rotation + 90) % 360;

    updateCanvasSize();

    applyFilters();
});

// Download the edited image
download.addEventListener("click", () => {
    const file = uploadImg.files[0];

    if (!file) return;

    download.href = canvas.toDataURL("image/jpeg");

    download.download = file.name.substring(0, file.name.lastIndexOf(".")) + "-edited";
});

// Show original image on preview button press
function showOriginal() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.filter = "none";

    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;

    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
}

preview.addEventListener("mousedown", showOriginal);
preview.addEventListener("touchstart", showOriginal);

function restorePreview() {
    updateCanvasSize();
    applyFilters();
}

preview.addEventListener("mouseup", restorePreview);
preview.addEventListener("mouseleave", restorePreview);
preview.addEventListener("touchend", restorePreview);
