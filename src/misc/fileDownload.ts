/**
 * Utility functions for downloading files in the browser
 */

/**
 * Download a JSON file with the given content and filename
 * @param content - The JSON content to download
 * @param filename - The name of the file to download (without extension)
 * @param extension - The file extension (default: 'json')
 */
export function downloadJsonFile(
  content: object,
  filename: string,
  extension: string = 'json'
): void {
  try {
    // Create a blob with the JSON content
    const jsonString = JSON.stringify(content, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    
    // Create a temporary URL for the blob
    const url = URL.createObjectURL(blob);
    
    // Create a temporary anchor element and trigger the download
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}.${extension}`;
    
    // Append to body, click, and clean up
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Revoke the URL to free up memory
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Failed to download file:', error);
    throw new Error(`Failed to download file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Download a text file with the given content and filename
 * @param content - The text content to download
 * @param filename - The name of the file to download (without extension)
 * @param extension - The file extension (default: 'txt')
 */
export function downloadTextFile(
  content: string,
  filename: string,
  extension: string = 'txt'
): void {
  try {
    // Create a blob with the text content
    const blob = new Blob([content], { type: 'text/plain' });
    
    // Create a temporary URL for the blob
    const url = URL.createObjectURL(blob);
    
    // Create a temporary anchor element and trigger the download
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}.${extension}`;
    
    // Append to body, click, and clean up
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Revoke the URL to free up memory
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Failed to download file:', error);
    throw new Error(`Failed to download file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Sanitize a filename to remove invalid characters
 * @param filename - The filename to sanitize
 * @returns A sanitized filename
 */
export function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[<>:"/\\|?*]/g, '') // Remove invalid characters
    .replace(/\s+/g, '_') // Replace spaces with underscores
    .trim();
}