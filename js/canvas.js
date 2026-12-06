window.PixelCanvas = (function () {
    const canvas = document.getElementById("pixelCanvas");
    const ctx = canvas.getContext("2d");

    ctx.imageSmoothingEnabled = false;

    let history = [];

    function saveHistory() {
        history.push(ctx.getImageData(0, 0, 64, 64));

        if (history.length > 30) {
            history.shift();
        }
    }

    function drawPixel(x, y, color, size, erase) {
        const offset = Math.floor(size / 2);

        if (erase) {
            ctx.clearRect(
                x - offset,
                y - offset,
                size,
                size
            );
        } else {
            ctx.fillStyle = color;
            ctx.fillRect(
                x - offset,
                y - offset,
                size,
                size
            );
        }
    }

    function drawLine(x0, y0, x1, y1, color, size, erase) {
        let dx = Math.abs(x1 - x0);
        let dy = Math.abs(y1 - y0);

        let sx = x0 < x1 ? 1 : -1;
        let sy = y0 < y1 ? 1 : -1;

        let error = dx - dy;

        while (true) {
            drawPixel(x0, y0, color, size, erase);

            if (x0 === x1 && y0 === y1) break;

            let e2 = 2 * error;

            if (e2 > -dy) {
                error -= dy;
                x0 += sx;
            }

            if (e2 < dx) {
                error += dx;
                y0 += sy;
            }
        }
    }

    function clear() {
        saveHistory();
        ctx.clearRect(0, 0, 64, 64);
    }

    function undo() {
        if (history.length === 0) return false;

        const previous = history.pop();
        ctx.putImageData(previous, 0, 0);

        return true;
    }

    function restore(data) {
        const image = new Image();

        image.onload = function () {
            ctx.clearRect(0, 0, 64, 64);
            ctx.drawImage(image, 0, 0, 64, 64);
        };

        image.src = data;
    }

    function exportPNG() {
        const link = document.createElement("a");

        link.download = "pixelforge-art.png";
        link.href = canvas.toDataURL("image/png");

        link.click();
    }

    return {
        canvas,
        ctx,
        saveHistory,
        drawPixel,
        drawLine,
        clear,
        undo,
        restore,
        exportPNG
    };
})();