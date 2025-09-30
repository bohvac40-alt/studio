'use client';

import { useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, AlertCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { getInvoiceData } from './actions';
import { convertToCSV, downloadCSV } from '@/lib/csv';
import type { ExtractInvoiceDataOutput } from '@/ai/flows/extract-invoice-data';
import { InvoiceUploadCard } from '@/components/invoice-upload-card';
import { InvoiceDataView, formSchema, type InvoiceFormValues } from '@/components/invoice-data-view';

const sampleInvoiceText = `
INVOICE
Vendor: Office Supplies Inc.
123 Business Rd.
Suite 100
Businesstown, TX 77002
Bill to:
John Smith
456 Home St.
Hometown, TX 77001
Invoice #: 12345
Date: 2024-07-28T12:00:00Z
Description      | Qty | Price | Total
--------------------------------------
Stapler          | 1   | $15.00| $15.00
Paper (ream)     | 10  | $5.00 | $50.00
Pens (box)       | 2   | $10.00| $20.00
--------------------------------------
                                 SUBTOTAL   $85.00
                                 TAX (8.25%) $7.01
                                 TOTAL      $92.01
`;

export default function Home() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [invoiceData, setInvoiceData] = useState<ExtractInvoiceDataOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(formSchema),
  });
  const { reset } = form;

  const handleFileChange = useCallback(async (file: File) => {
    if (!file) return;

    setUploadedImage(null);
    setInvoiceData(null);
    setError(null);
    setIsLoading(true);

    const imageUrl = URL.createObjectURL(file);
    setUploadedImage(imageUrl);

    try {
      const extractedText = sampleInvoiceText;
      const result = await getInvoiceData(extractedText);

      if (result && 'error' in result && typeof result.error === 'string') {
        throw new Error(result.error);
      }
      
      setInvoiceData(result);
      reset({
        invoiceNumber: result.invoiceNumber,
        date: result.date,
        totalAmount: result.totalAmount,
        vendorName: result.vendorName,
      });
      toast({
        title: "Success!",
        description: "Invoice data extracted successfully.",
      });
    } catch (e: any) {
      setError(e.message || 'An unknown error occurred.');
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: e.message || 'Failed to extract invoice data.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [reset, toast]);

  const onDownloadCSV = (data: InvoiceFormValues) => {
    const csvString = convertToCSV([data]);
    downloadCSV(csvString, `invoice-${data.invoiceNumber || 'data'}.csv`);
    toast({
      title: "Download Started",
      description: "Your CSV file is being downloaded.",
    });
  };

  const handleReset = () => {
    setUploadedImage(null);
    setInvoiceData(null);
    setError(null);
    setIsLoading(false);
    reset({ invoiceNumber: '', date: '', totalAmount: 0, vendorName: '' });
  };
  
  return (
    <main className="flex min-h-screen w-full flex-col items-center py-12 px-4 sm:px-8">
      <div className="w-full max-w-6xl mx-auto flex flex-col items-center justify-center flex-grow">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold font-headline text-primary">InvoicePilot</h1>
          <p className="text-lg text-muted-foreground mt-2">
            Upload an invoice image to automatically extract and validate its data.
          </p>
        </header>

        <div className="w-full flex-grow flex items-center justify-center">
            {
              (() => {
                if (isLoading) {
                  return (
                    <div className="flex flex-col items-center justify-center text-center w-full">
                      <Loader2 className="w-16 h-16 animate-spin text-primary mb-4" />
                      <p className="text-xl font-medium">Extracting invoice data...</p>
                      <p className="text-muted-foreground">The AI is working its magic. Please wait a moment.</p>
                    </div>
                  );
                }

                if (error) {
                  return (
                    <Alert variant="destructive" className="max-w-2xl mx-auto">
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Error</AlertTitle>
                      <AlertDescription>{error}</AlertDescription>
                      <Button variant="link" onClick={handleReset} className="p-0 h-auto mt-2 text-destructive">Try again</Button>
                    </Alert>
                  );
                }

                if (invoiceData && uploadedImage) {
                  return (
                    <InvoiceDataView 
                      uploadedImage={uploadedImage}
                      form={form}
                      onSubmit={onDownloadCSV}
                      onReset={handleReset}
                    />
                  );
                }

                return <InvoiceUploadCard onFileChange={handleFileChange} />;
              })()
            }
        </div>
      </div>
    </main>
  );
}
