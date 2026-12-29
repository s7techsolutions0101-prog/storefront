// Product photos are made smaller in the browser before they are stored, so the shop
// never downloads a multi-megabyte camera photo to show a small card.
const MAX_SIDE = 1200;
const QUALITY = 0.82;
/** The size an image is drawn at so that neither side exceeds maxSide. Never enlarges. */
export function fitWithin(width, height, maxSide) {
    const scale = Math.min(1, maxSide / Math.max(width, height));
    return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}
/** Returns a smaller WebP copy of the photo, or the original when the browser cannot make one or it is not smaller. */
export async function shrinkImage(file) {
    try {
        const bitmap = await createImageBitmap(file);
        const size = fitWithin(bitmap.width, bitmap.height, MAX_SIDE);
        const canvas = document.createElement("canvas");
        canvas.width = size.width;
        canvas.height = size.height;
        const context = canvas.getContext("2d");
        if (!context)
            return file;
        context.drawImage(bitmap, 0, 0, size.width, size.height);
        bitmap.close();
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", QUALITY));
        return blob && blob.size < file.size ? blob : file;
    }
    catch {
        return file;
    }
}
