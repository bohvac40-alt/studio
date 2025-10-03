'use server';

/**
 * @fileOverview A flow to extract invoice data from an image using AI.
 *
 * - extractInvoiceData - A function that extracts invoice data from an image data URI.
 * - ExtractInvoiceDataInput - The input type for the extractInvoiceData function.
 * - ExtractInvoiceDataOutput - The return type for the extractInvoiceData function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ExtractInvoiceDataInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "An image of an invoice, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ExtractInvoiceDataInput = z.infer<
  typeof ExtractInvoiceDataInputSchema
>;

const PartySchema = z.object({
  name: z.string().describe('Meno spoločnosti alebo osoby.'),
  address: z.string().describe('Plná adresa.'),
  ico: z.string().optional().describe('IČO (Identifikačné číslo organizácie).'),
  dic: z.string().optional().describe('DIČ (Daňové identifikačné číslo).'),
  icdph: z.string().optional().describe('IČ DPH (IČ pre daň z pridanej hodnoty).'),
});

const LineItemSchema = z.object({
  description: z.string().describe('Popis položky alebo služby.'),
  quantity: z.number().describe('Množstvo.'),
  unitPrice: z.number().describe('Jednotková cena.'),
  total: z.number().describe('Celková cena za položku.'),
});

const SummarySchema = z.object({
  subtotal: z.number().describe('Medzisúčet (celková suma bez DPH).'),
  vatAmount: z.number().describe('Celková suma DPH.'),
  total: z.number().describe('Celková suma na zaplatenie (vrátane DPH).'),
});

const ExtractInvoiceDataOutputSchema = z.object({
  invoiceNumber: z.string().describe('Číslo faktúry.'),
  issueDate: z.string().describe('Dátum vystavenia faktúry v formáte YYYY-MM-DD.'),
  dueDate: z.string().describe('Dátum splatnosti faktúry v formáte YYYY-MM-DD.'),
  deliveryDate: z.string().optional().describe('Dátum dodania tovaru alebo služby v formáte YYYY-MM-DD.'),
  paymentMethod: z.string().optional().describe('Spôsob platby (napr. prevodom, v hotovosti).'),
  supplier: PartySchema.describe('Údaje o dodávateľovi.'),
  customer: PartySchema.describe('Údaje o odberateľovi.'),
  lineItems: z.array(LineItemSchema).describe('Zoznam položiek na faktúre.'),
  summary: SummarySchema.describe('Súhrnné finančné údaje faktúry.'),
  notes: z.string().optional().describe('Akékoľvek ďalšie relevantné informácie, text alebo poznámky nájdené na faktúre, ktoré sa nezmestia do iných polí.'),
});


export type ExtractInvoiceDataOutput = z.infer<
  typeof ExtractInvoiceDataOutputSchema
>;

const extractInvoicePrompt = ai.definePrompt({
  name: 'extractInvoicePrompt',
  input: { schema: ExtractInvoiceDataInputSchema },
  output: { schema: ExtractInvoiceDataOutputSchema },
  prompt: `Ste expert na extrakciu štruktúrovaných dát z dokumentov v slovenčine. 
  
  Analyzujte nasledujúci obrázok faktúry a extrahujte požadované polia. Dávajte pozor na správne priradenie údajov pre dodávateľa (supplier) a odberateľa (customer). 
  IČO je identifikačné číslo organizácie.
  DIČ je daňové identifikačné číslo.
  IČ DPH je identifikačné číslo pre daň z pridanej hodnoty.
  Do poľa 'notes' vložte akýkoľvek ďalší text alebo dôležité informácie, ktoré sa nenachádzajú v ostatných štruktúrovaných poliach.
  
  Image: {{media url=imageDataUri}}`,
});

const extractInvoiceDataFlow = ai.defineFlow(
  {
    name: 'extractInvoiceDataFlow',
    inputSchema: ExtractInvoiceDataInputSchema,
    outputSchema: ExtractInvoiceDataOutputSchema,
  },
  async (input) => {
    const { output } = await extractInvoicePrompt(input);
    return output!;
  }
);


export async function extractInvoiceData(
  input: ExtractInvoiceDataInput
): Promise<ExtractInvoiceDataOutput> {
  return extractInvoiceDataFlow(input);
}
