
const canvas = PixelCanvas.canvas;

const colorPicker = document.getElementById("colorPicker");
const brushSize = document.getElementById("brushSize");
const sizeValue = document.getElementById("sizeValue");
const statusText = document.getElementById("status");

let currentTool = "pencil";
let isDrawing = false;
let lastPosition = null;

function setStatus(message) {
    statusText.textContent = message;
}

function getPosition(event) {
    const rect = canvas.getBoundingClientRect();

    return {
        x: Math.max(0, Math.min(63,
            Math.floor((event.clientX - rect.left) / rect.width * 64)
        )),
        y: Math.max(0, Math.min(63,
            Math.floor((event.clientY - rect.top) / rect.height * 64)
        ))
    };
}

function draw(event) {
    if (!isDrawing) return;

    const position = getPosition(event);

    const color = currentTool === "eraser"
        ? "#000000"
        : colorPicker.value;

    const erase = currentTool === "eraser";
    const size = Number(brushSize.value);

    if (lastPosition) {
        PixelCanvas.drawLine(
            lastPosition.x,
            lastPosition.y,
            position.x,
            position.y,
            color,
            size,
            erase
        );
    } else {
        PixelCanvas.drawPixel(
            position.x,
            position.y,
            color,
            size,
            erase
        );
    }

    lastPosition = position;
}

canvas.addEventListener("pointerdown", function (event) {
    event.preventDefault();

    isDrawing = true;
    lastPosition = null;

    PixelCanvas.saveHistory();

    canvas.setPointerCapture(event.pointerId);

    draw(event);
    setStatus("Drawing...");
});

canvas.addEventListener("pointermove", draw);

function stopDrawing() {
    if (isDrawing) {
        isDrawing = false;
        lastPosition = null;
        setStatus("Ready");
    }
}

canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);

document.querySelectorAll("[data-tool]").forEach(function (button) {
    button.addEventListener("click", function () {
        currentTool = button.dataset.tool;

        document.querySelectorAll("[data-tool]").forEach(function (item) {
            item.classList.remove("active");
        });

        button.classList.add("active");

        setStatus(
            currentTool === "pencil" ? "Pencil selected" : "Eraser selected"
        );
    });
});

brushSize.addEventListener("input", function () {
    sizeValue.textContent = brushSize.value + " px";
});

document.getElementById("undoBtn").addEventListener("click", function () {
    if (PixelCanvas.undo()) {
        setStatus("Undo completed");
    } else {
        setStatus("Nothing to undo");
    }
});

document.getElementById("clearBtn").addEventListener("click", function () {
    PixelCanvas.clear();
    setStatus("Canvas cleared");
});

document.getElementById("saveBtn").addEventListener("click", function () {
    if (PixelStorage.save(canvas)) {
        setStatus("Project saved");
    } else {
        setStatus("Save failed");
    }
});

document.getElementById("exportBtn").addEventListener("click", function () {
    PixelCanvas.exportPNG();
    setStatus("PNG exported");
});

document.addEventListener("keydown", function (event) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();

        if (PixelCanvas.undo()) {
            setStatus("Undo completed");
        }
    }
});

const savedProject = PixelStorage.load();

if (savedProject) {
    PixelCanvas.restore(savedProject);
    setStatus("Project restored");
}
