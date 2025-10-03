'use client';

import { useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, AlertCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { convertToCSV, downloadCSV } from '@/lib/csv';
import { extractInvoiceData, type ExtractInvoiceDataOutput } from '@/ai/flows/extract-invoice-data';
import { InvoiceUploadCard } from '@/components/invoice-upload-card';
import { InvoiceDataView, formSchema, type InvoiceFormValues } from '@/components/invoice-data-view';
import { convertFileToDataURI } from '@/lib/utils';
import { downloadJSON } from '@/lib/json';


export default function Home() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [invoiceData, setInvoiceData] = useState<ExtractInvoiceDataOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      supplier: { name: '', address: '', ico: '', dic: '', icdph: '' },
      customer: { name: '', address: '', ico: '', dic: '', icdph: '' },
      invoiceNumber: '',
      issueDate: '',
      dueDate: '',
      deliveryDate: '',
      paymentMethod: '',
      lineItems: [],
      summary: { subtotal: 0, vatAmount: 0, total: 0 },
      notes: '',
    }
  });
  const { reset, handleSubmit } = form;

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
      const result = await extractInvoiceData({ imageDataUri });
      
      const dataToSet = {
        ...result,
        lineItems: result.lineItems || [],
      };

      setInvoiceData(dataToSet);
      reset(dataToSet);
      toast({
        title: "Úspech!",
        description: "Údaje z faktúry boli úspešne extrahované.",
      });
    } catch (e: any) {
      setError(e.message || 'Vyskytla sa neznáma chyba.');
      toast({
        variant: 'destructive',
        title: 'Ups! Niečo sa pokazilo.',
        description: e.message || 'Nepodarilo sa extrahovať údaje z faktúry.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [reset, toast]);

  const onDownloadCSV = (data: InvoiceFormValues) => {
    const flattenedData = {
      cislo_faktury: data.invoiceNumber,
      datum_vystavenia: data.issueDate,
      datum_splatnosti: data.dueDate,
      datum_dodania: data.deliveryDate,
      sposob_platby: data.paymentMethod,
      dodavatel_nazov: data.supplier.name,
      dodavatel_adresa: data.supplier.address,
      dodavatel_ico: data.supplier.ico,
      dodavatel_dic: data.supplier.dic,
      dodavatel_ic_dph: data.supplier.icdph,
      odberatel_nazov: data.customer.name,
      odberatel_adresa: data.customer.address,
      odberatel_ico: data.customer.ico,
      odberatel_dic: data.customer.dic,
      odberatel_ic_dph: data.customer.icdph,
      medzisucet: data.summary.subtotal,
      dph: data.summary.vatAmount,
      celkova_suma: data.summary.total,
      poznamky: data.notes,
      polozky: JSON.stringify(data.lineItems)
    }
    const csvString = convertToCSV([flattenedData]);
    downloadCSV(csvString, `faktura-${data.invoiceNumber || 'data'}.csv`);
    toast({
      title: "Sťahovanie začalo",
      description: "Váš CSV súbor sa sťahuje.",
    });
  };
  
  const onDownloadJSON = (data: InvoiceFormValues) => {
    downloadJSON(data, `faktura-${data.invoiceNumber || 'data'}.json`);
    toast({
      title: "Sťahovanie začalo",
      description: "Váš JSON súbor sa sťahuje.",
    });
  };

  const handleReset = () => {
    setUploadedImage(null);
    setInvoiceData(null);
    setError(null);
    setIsLoading(false);
    reset({
      supplier: { name: '', address: '', ico: '', dic: '', icdph: '' },
      customer: { name: '', address: '', ico: '', dic: '', icdph: '' },
      invoiceNumber: '',
      issueDate: '',
      dueDate: '',
      deliveryDate: '',
      paymentMethod: '',
      lineItems: [],
      summary: { subtotal: 0, vatAmount: 0, total: 0 },
      notes: '',
    });
  };
  
  return (
    <main className="flex min-h-screen w-full flex-col items-center py-12 px-4 sm:px-8">
      <div className="w-full max-w-6xl mx-auto flex flex-col items-center justify-center flex-grow">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold font-headline text-primary">Evidencia faktúr</h1>
          <p className="text-lg text-muted-foreground mt-2">
            Nahrajte obrázok alebo PDF faktúry a automaticky extrahujte a overte jej údaje.
          </p>
        </header>

        <div className="w-full flex-grow flex items-center justify-center">
            {
              (() => {
                if (isLoading) {
                  return (
                    <div className="flex flex-col items-center justify-center text-center w-full">
                      <Loader2 className="w-16 h-16 animate-spin text-primary mb-4" />
                      <p className="text-xl font-medium">Extrahujem dáta z faktúry...</p>
                      <p className="text-muted-foreground">AI pracuje na svojej mágii. Prosím, chvíľu počkajte.</p>
                    </div>
                  );
                }

                if (error) {
                  return (
                    <Alert variant="destructive" className="max-w-2xl mx-auto">
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Chyba</AlertTitle>
                      <AlertDescription>{error}</AlertDescription>
                      <Button variant="link" onClick={handleReset} className="p-0 h-auto mt-2 text-destructive">Skúsiť znova</Button>
                    </Alert>
                  );
                }

                if (invoiceData && uploadedImage) {
                  return (
                    <InvoiceDataView 
                      uploadedImage={uploadedImage}
                      form={form}
                      onDownloadCSV={handleSubmit(onDownloadCSV)}
                      onDownloadJSON={handleSubmit(onDownloadJSON)}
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

    