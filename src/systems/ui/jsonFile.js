/**
 * Download and file-picker helpers for JSON files (browser only).
 */

/**
 * Offers `data` as a pretty-printed JSON file download.
 * @param {string} fileName
 * @param {unknown} data
 */
export function downloadJsonFile(fileName, data) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

/**
 * Lets the user choose a `.json` file and parses it.
 * The promise resolves with the parsed JSON, stays pending when the dialog is cancelled (browsers do not report
 * that reliably) and rejects when the file cannot be read or parsed.
 * @returns {Promise<unknown>}
 */
export function pickJsonFile() {
    return new Promise((resolve, reject) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json,application/json';
        input.addEventListener('change', async () => {
            const file = input.files?.[0];
            if (!file) return;
            try {
                resolve(JSON.parse(await file.text()));
            } catch (error) {
                reject(error);
            }
        });
        input.click();
    });
}
