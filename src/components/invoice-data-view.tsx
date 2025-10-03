'use client';
import Image from 'next/image';
import type { UseFormReturn } from 'react-hook-form';
import { Controller } from 'react-hook-form';
import { z } from 'zod';
import { FileText, Calendar, DollarSign, Building, Download, FileJson } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export const formSchema = z.object({
  invoiceNumber: z.string().min(1, 'Číslo faktúry je povinné'),
  date: z.string().min(1, 'Dátum je povinný'),
  totalAmount: z.coerce.number().min(0.01, 'Celková suma musí byť väčšia ako 0'),
  vendorName: z.string().min(1, 'Názov dodávateľa je povinný'),
});

export type InvoiceFormValues = z.infer<typeof formSchema>;

type InvoiceDataViewProps = {
  uploadedImage: string;
  form: UseFormReturn<InvoiceFormValues>;
  onDownloadCSV: () => void;
  onDownloadJSON: () => void;
  onReset: () => void;
};

export function InvoiceDataView({ uploadedImage, form, onDownloadCSV, onDownloadJSON, onReset }: InvoiceDataViewProps) {
  const { control, formState: { errors } } = form;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Overiť údaje faktúry</CardTitle>
        <CardDescription>Skontrolujte a upravte extrahované údaje, potom si ich stiahnite.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-8">
          <div className="flex flex-col items-center justify-center bg-muted/50 rounded-lg p-4 h-[60vh] md:h-auto">
            <Image
              src={uploadedImage}
              alt="Uploaded Invoice"
              width={600}
              height={800}
              className="rounded-md object-contain max-h-full w-auto"
            />
          </div>
          <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
            <div>
              <Label htmlFor="vendorName" className="flex items-center gap-2 mb-2">
                <Building className="w-4 h-4" />
                Názov dodávateľa
              </Label>
              <Controller
                name="vendorName"
                control={control}
                render={({ field }) => <Input id="vendorName" {...field} />}
              />
              {errors.vendorName && <p className="text-sm text-destructive mt-1">{errors.vendorName.message}</p>}
            </div>
            <div>
              <Label htmlFor="invoiceNumber" className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4" />
                Číslo faktúry
              </Label>
              <Controller
                name="invoiceNumber"
                control={control}
                render={({ field }) => <Input id="invoiceNumber" {...field} />}
              />
              {errors.invoiceNumber && <p className="text-sm text-destructive mt-1">{errors.invoiceNumber.message}</p>}
            </div>
            <div>
              <Label htmlFor="date" className="flex items-center gap-2 mb-2">
                <Calendar className="w-4 h-4" />
                Dátum
              </Label>
              <Controller
                name="date"
                control={control}
                render={({ field }) => <Input id="date" type="date" {...field} value={typeof field.value === 'string' ? field.value.split('T')[0] : ''} />}
              />
              {errors.date && <p className="text-sm text-destructive mt-1">{errors.date.message}</p>}
            </div>
            <div>
              <Label htmlFor="totalAmount" className="flex items-center gap-2 mb-2">
                <DollarSign className="w-4 h-4" />
                Celková suma
              </Label>
              <Controller
                name="totalAmount"
                control={control}
                render={({ field }) => <Input id="totalAmount" type="number" step="0.01" {...field} />}
              />
              {errors.totalAmount && <p className="text-sm text-destructive mt-1">{errors.totalAmount.message}</p>}
            </div>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button onClick={onDownloadCSV} className="w-full sm:w-auto bg-accent text-accent-foreground hover:bg-accent/90">
                <Download className="mr-2 h-4 w-4" />
                Stiahnuť CSV
              </Button>
              <Button onClick={onDownloadJSON} className="w-full sm:w-auto bg-accent text-accent-foreground hover:bg-accent/90">
                <FileJson className="mr-2 h-4 w-4" />
                Stiahnuť JSON
              </Button>
              <Button variant="outline" type="button" onClick={onReset} className="w-full sm:w-auto">
                Začať odznova
              </Button>
            </div>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}
