'use server';

/**
 * @fileOverview A flow to extract invoice data from text using AI.
 *
 * - extractInvoiceData - A function that extracts invoice data from text.
 * - ExtractInvoiceDataInput - The input type for the extractInvoiceData function.
 * - ExtractInvoiceDataOutput - The return type for the extractInvoiceData function.
 */

import {z} from 'genkit';


const ExtractInvoiceDataOutputSchema = z.object({
  invoiceNumber: z.string().describe('The invoice number.'),
  date: z.string().describe('The invoice date.'),
  totalAmount: z.number().describe('The total amount of the invoice.'),
  vendorName: z.string().describe('The name of the vendor.'),
});

export type ExtractInvoiceDataOutput = z.infer<
  typeof ExtractInvoiceDataOutputSchema
>;
