window.PixelStorage = {
    save: function (canvas) {
        try {
            const data = canvas.toDataURL("image/png");

            localStorage.setItem("pixelforge_project", data);

            return true;
        } catch (error) {
            console.error(error);
            return false;
        }
    },

    load: function () {
        return localStorage.getItem("pixelforge_project");
    },

    remove: function () {
        localStorage.removeItem("pixelforge_project");
    }
};