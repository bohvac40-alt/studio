'use client';
import Image from 'next/image';
import type { UseFormReturn } from 'react-hook-form';
import { Controller, useFieldArray } from 'react-hook-form';
import { z } from 'zod';
import { FileText, Calendar, DollarSign, Building, Download, FileJson, Users, Trash2, PlusCircle, PencilRuler } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';

const partySchema = z.object({
  name: z.string().min(1, 'Meno je povinné'),
  address: z.string().optional(),
  ico: z.string().optional(),
  dic: z.string().optional(),
  icdph: z.string().optional(),
});

const lineItemSchema = z.object({
  description: z.string().min(1, 'Popis je povinný'),
  quantity: z.coerce.number(),
  unitPrice: z.coerce.number(),
  total: z.coerce.number(),
});

const summarySchema = z.object({
  subtotal: z.coerce.number(),
  vatAmount: z.coerce.number(),
  total: z.coerce.number(),
});

export const formSchema = z.object({
  supplier: partySchema,
  customer: partySchema,
  invoiceNumber: z.string().min(1, 'Číslo faktúry je povinné'),
  issueDate: z.string().min(1, 'Dátum vystavenia je povinný'),
  dueDate: z.string().min(1, 'Dátum splatnosti je povinný'),
  deliveryDate: z.string().optional(),
  paymentMethod: z.string().optional(),
  lineItems: z.array(lineItemSchema),
  summary: summarySchema,
  notes: z.string().optional(),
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
  const { fields, append, remove } = useFieldArray({
    control,
    name: "lineItems",
  });
  
  const formatDateForInput = (dateString: string | null | undefined) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString; // Return original if invalid
      return date.toISOString().split('T')[0];
    } catch (e) {
      return dateString; // Return original if error
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Overiť údaje faktúry</CardTitle>
        <CardDescription>Skontrolujte a upravte extrahované údaje, potom si ich stiahnite.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="flex flex-col items-center justify-center bg-muted/50 rounded-lg p-4 h-[60vh] lg:h-auto order-last lg:order-first sticky top-4">
            <Image
              src={uploadedImage}
              alt="Uploaded Invoice"
              width={600}
              height={800}
              className="rounded-md object-contain max-h-full w-auto"
            />
          </div>
          <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Supplier */}
              <div className="space-y-4 p-4 border rounded-lg bg-card">
                <h3 className="font-semibold flex items-center gap-2"><Building className="w-5 h-5 text-primary" />Dodávateľ</h3>
                <div>
                  <Label htmlFor="supplier.name">Meno</Label>
                  <Controller name="supplier.name" control={control} render={({ field }) => <Input {...field} />} />
                  {errors.supplier?.name && <p className="text-sm text-destructive mt-1">{errors.supplier.name.message}</p>}
                </div>
                <div>
                  <Label htmlFor="supplier.address">Adresa</Label>
                  <Controller name="supplier.address" control={control} render={({ field }) => <Input {...field} value={field.value ?? ''} />} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="supplier.ico">IČO</Label>
                    <Controller name="supplier.ico" control={control} render={({ field }) => <Input {...field} value={field.value ?? ''} />} />
                  </div>
                  <div>
                    <Label htmlFor="supplier.dic">DIČ</Label>
                    <Controller name="supplier.dic" control={control} render={({ field }) => <Input {...field} value={field.value ?? ''} />} />
                  </div>
                </div>
                <div>
                  <Label htmlFor="supplier.icdph">IČ DPH</Label>
                  <Controller name="supplier.icdph" control={control} render={({ field }) => <Input {...field} value={field.value ?? ''} />} />
                </div>
              </div>

              {/* Customer */}
              <div className="space-y-4 p-4 border rounded-lg bg-card">
                <h3 className="font-semibold flex items-center gap-2"><Users className="w-5 h-5 text-primary" />Odberateľ</h3>
                <div>
                  <Label htmlFor="customer.name">Meno</Label>
                  <Controller name="customer.name" control={control} render={({ field }) => <Input {...field} />} />
                  {errors.customer?.name && <p className="text-sm text-destructive mt-1">{errors.customer.name.message}</p>}
                </div>
                <div>
                  <Label htmlFor="customer.address">Adresa</Label>
                  <Controller name="customer.address" control={control} render={({ field }) => <Input {...field} value={field.value ?? ''} />} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="customer.ico">IČO</Label>
                    <Controller name="customer.ico" control={control} render={({ field }) => <Input {...field} value={field.value ?? ''} />} />
                  </div>
                  <div>
                    <Label htmlFor="customer.dic">DIČ</Label>
                    <Controller name="customer.dic" control={control} render={({ field }) => <Input {...field} value={field.value ?? ''} />} />
                  </div>
                </div>
                <div>
                  <Label htmlFor="customer.icdph">IČ DPH</Label>
                  <Controller name="customer.icdph" control={control} render={({ field }) => <Input {...field} value={field.value ?? ''} />} />
                </div>
              </div>
            </div>

            <Separator />
            
            <div className="p-4 border rounded-lg bg-card">
                <h3 className="font-semibold flex items-center gap-2 mb-4"><FileText className="w-5 h-5 text-primary" />Detaily faktúry</h3>
                <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="invoiceNumber">Číslo faktúry</Label>
                      <Controller name="invoiceNumber" control={control} render={({ field }) => <Input {...field} />} />
                      {errors.invoiceNumber && <p className="text-sm text-destructive mt-1">{errors.invoiceNumber.message}</p>}
                    </div>
                    <div>
                      <Label htmlFor="paymentMethod">Spôsob platby</Label>
                      <Controller name="paymentMethod" control={control} render={({ field }) => <Input {...field} value={field.value ?? ''} />} />
                    </div>
                    <div>
                      <Label htmlFor="issueDate">Dátum vystavenia</Label>
                      <Controller name="issueDate" control={control} render={({ field }) => <Input type="date" {...field} value={formatDateForInput(field.value)} />} />
                      {errors.issueDate && <p className="text-sm text-destructive mt-1">{errors.issueDate.message}</p>}
                    </div>
                    <div>
                      <Label htmlFor="dueDate">Dátum splatnosti</Label>
                      <Controller name="dueDate" control={control} render={({ field }) => <Input type="date" {...field} value={formatDateForInput(field.value)} />} />
                      {errors.dueDate && <p className="text-sm text-destructive mt-1">{errors.dueDate.message}</p>}
                    </div>
                    <div>
                      <Label htmlFor="deliveryDate">Dátum dodania</Label>
                      <Controller name="deliveryDate" control={control} render={({ field }) => <Input type="date" {...field} value={formatDateForInput(field.value)} />} />
                    </div>
                </div>
            </div>


            <Separator />

            {/* Line Items */}
            <div className="space-y-4 p-4 border rounded-lg bg-card">
              <h3 className="font-semibold flex items-center gap-2">Položky faktúry</h3>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Popis</TableHead>
                    <TableHead className="w-24">Množ.</TableHead>
                    <TableHead className="w-32">Jedn. cena</TableHead>
                    <TableHead className="w-32 text-right">Spolu</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fields.map((item, index) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <Controller name={`lineItems.${index}.description`} control={control} render={({ field }) => <Input {...field} />} />
                      </TableCell>
                      <TableCell>
                        <Controller name={`lineItems.${index}.quantity`} control={control} render={({ field }) => <Input type="number" {...field} />} />
                      </TableCell>
                      <TableCell>
                        <Controller name={`lineItems.${index}.unitPrice`} control={control} render={({ field }) => <Input type="number" {...field} />} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Controller name={`lineItems.${index}.total`} control={control} render={({ field }) => <Input type="number" className="text-right" {...field} />} />
                      </TableCell>
                      <TableCell>
                        <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Button type="button" variant="outline" size="sm" onClick={() => append({ description: '', quantity: 1, unitPrice: 0, total: 0 })}>
                <PlusCircle className="mr-2 h-4 w-4" /> Pridať položku
              </Button>
            </div>

            <Separator />

            {/* Summary */}
            <div className="space-y-4 p-4 border rounded-lg bg-card">
                <h3 className="font-semibold flex items-center gap-2"><DollarSign className="w-5 h-5 text-primary" />Súhrn</h3>
                <div className="grid md:grid-cols-3 gap-6">
                    <div>
                      <Label htmlFor="summary.subtotal">Medzisúčet</Label>
                      <Controller name="summary.subtotal" control={control} render={({ field }) => <Input type="number" {...field} />} />
                    </div>
                    <div>
                      <Label htmlFor="summary.vatAmount">DPH</Label>
                      <Controller name="summary.vatAmount" control={control} render={({ field }) => <Input type="number" {...field} />} />
                    </div>
                    <div>
                      <Label htmlFor="summary.total" className="font-bold">Celková suma</Label>
                      <Controller name="summary.total" control={control} render={({ field }) => <Input type="number" {...field} className="font-bold text-lg" />} />
                       {errors.summary?.total && <p className="text-sm text-destructive mt-1">{errors.summary.total.message}</p>}
                    </div>
                </div>
            </div>

             <Separator />

            {/* Notes */}
            <div className="space-y-4 p-4 border rounded-lg bg-card">
                <h3 className="font-semibold flex items-center gap-2"><PencilRuler className="w-5 h-5 text-primary" />Poznámky</h3>
                <div>
                  <Label htmlFor="notes">Ďalšie informácie</Label>
                  <Controller name="notes" control={control} render={({ field }) => <Textarea {...field} rows={4} placeholder="Ďalšie informácie extrahované z faktúry..." value={field.value ?? ''}/>} />
                </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-4">
              <Button onClick={onDownloadCSV} className="flex-grow sm:flex-grow-0 bg-accent text-accent-foreground hover:bg-accent/90">
                <Download className="mr-2 h-4 w-4" />
                Stiahnuť CSV
              </Button>
              <Button onClick={onDownloadJSON} className="flex-grow sm:flex-grow-0 bg-accent text-accent-foreground hover:bg-accent/90">
                <FileJson className="mr-2 h-4 w-4" />
                Stiahnuť JSON
              </Button>
              <Button variant="outline" type="button" onClick={onReset} className="flex-grow sm:flex-grow-0 sm:ml-auto">
                Začať odznova
              </Button>
            </div>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}
