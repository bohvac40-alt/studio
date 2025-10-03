'use client';
import { useCallback } from 'react';
import { Upload } from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type InvoiceUploadCardProps = {
  onFileChange: (file: File) => void;
};

export function InvoiceUploadCard({ onFileChange }: InvoiceUploadCardProps) {
  const handleDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      onFileChange(event.dataTransfer.files[0]);
    }
  }, [onFileChange]);

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onFileChange(event.target.files[0]);
    }
  };

  return (
    <Card
      className="w-full max-w-2xl mx-auto border-2 border-dashed hover:border-primary transition-colors duration-300 bg-background/50"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      <CardContent className="p-12 flex flex-col items-center justify-center text-center">
        <Upload className="w-16 h-16 text-muted-foreground mb-4" />
        <h3 className="text-2xl font-semibold">Nahrajte svoju faktúru</h3>
        <p className="text-muted-foreground mt-2">Presuňte sem obrázok alebo PDF, alebo kliknite pre výber súboru</p>
        <Input
          id="file-upload"
          type="file"
          className="hidden"
          accept="image/*,application/pdf"
          onChange={handleFileSelect}
        />
        <Button asChild variant="outline" className="mt-6">
          <label htmlFor="file-upload">Prehľadávať súbory</label>
        </Button>
      </CardContent>
    </Card>
  );
}
