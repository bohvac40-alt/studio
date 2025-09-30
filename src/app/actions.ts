'use server';

import { extractInvoiceData } from '@/ai/flows/extract-invoice-data';
import { extractTextFromImage } from '@/ai/flows/extract-text-from-image';

export async function getInvoiceData(text: string) {
  try {
    const result = await extractInvoiceData({ text });
    return result;
  } catch (error) {
    console.error('Error extracting invoice data:', error);
    return { error: `Failed to extract invoice data. Please try again.` };
  }
}

export async function getTextFromImage(imageDataUri: string) {
  try {
    const result = await extractTextFromImage({ imageDataUri });
    return result;
  } catch (error) {
    console.error('Error extracting text from image:', error);
    return { error: `Failed to extract text from image. Please try again.` };
  }
}
