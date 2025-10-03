'use client';

import { useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, AlertCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { convertToCSV, downloadCSV } from '@/lib/csv';
import type { ExtractInvoiceDataOutput } from '@/ai/flows/extract-invoice-data';
import { InvoiceUploadCard } from '@/components/invoice-upload-card';
import { InvoiceDataView, formSchema, type InvoiceFormValues } from '@/components/invoice-data-view';
import { convertFileToDataURI } from '@/lib/utils';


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
      const imageDataUri = await convertFileToDataURI(file);
      const webhookUrl = process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL;

      if (!webhookUrl) {
        throw new Error("The n8n webhook URL is not configured. Please set NEXT_PUBLIC_N8N_WEBHOOK_URL in your environment variables.");
      }

      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ imageDataUri }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'An unknown error occurred during the webhook call.' }));
        throw new Error(`Webhook failed: ${response.statusText} - ${errorData.message}`);
      }
      
      const result: ExtractInvoiceDataOutput = await response.json();
      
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
