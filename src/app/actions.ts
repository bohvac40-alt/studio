'use server';

import { extractInvoiceData } from '@/ai/flows/extract-invoice-data';

export async function getInvoiceData(text: string) {
  try {
    const result = await extractInvoiceData({ text });
    return result;
  } catch (error) {
    console.error('Error extracting invoice data:', error);
    return { error: `Failed to extract invoice data. Please try again.` };
  }
}
