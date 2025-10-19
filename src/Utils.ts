/**
 * Parse color string (#aabbcc) to number value.
 * 
 * @param {string} value - color string as "#aabbcc"
 *
 * @returns {number} - number value of color from string
 */
export function parseColor(value: string): number {
    let colorStr = value;
    if (colorStr[0] === '#') {
        colorStr = colorStr.substring(1);
    }

    const colorInt = parseInt(colorStr, 16);
    return colorInt;
}

/** 
 * Degrees to radians
 */
export function degToRad(degree: number): number {
    return degree * Math.PI / 180;
}

export async function loadJSON(url: string) {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Response status: ${response.status}`);
        }

        const json = await response.json();

        return json;
    } catch (error) {
        console.error(error);
    }
};
