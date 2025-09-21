"use client";

import { useState, useEffect, useMemo } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import Image from 'next/image';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Download, ChevronDown, ChevronRight, AlertCircle, Loader2 } from 'lucide-react';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Submission {
  id: string;
  phone: string;
  client_ts: string;
  status: string;
  angles: {
    frente: string;
    lado: string;
    costas: string;
  };
  uid: string;
}

const SubmissionsTable = () => {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        const q = query(collection(db, 'submissions'), orderBy('server_ts', 'desc'));
        const querySnapshot = await getDocs(q);
        const subs = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Submission[];
        setSubmissions(subs);
      } catch (err) {
        console.error(err);
        setError('Falha ao carregar as submissões.');
      } finally {
        setLoading(false);
      }
    };
    fetchSubmissions();
  }, []);

  const filteredSubmissions = useMemo(() => {
    return submissions.filter(sub =>
      sub.phone.includes(searchTerm)
    );
  }, [submissions, searchTerm]);

  const toggleRow = (id: string) => {
    const newExpandedRows = new Set(expandedRows);
    if (newExpandedRows.has(id)) {
      newExpandedRows.delete(id);
    } else {
      newExpandedRows.add(id);
    }
    setExpandedRows(newExpandedRows);
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  if (error) {
    return <div className="text-destructive flex items-center justify-center h-64"><AlertCircle className="mr-2"/> {error}</div>;
  }

  return (
    <Card>
        <CardHeader>
            <CardTitle>Submissões Recentes</CardTitle>
            <div className="mt-4">
                <Input
                    placeholder="Buscar por telefone..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="max-w-sm"
                />
            </div>
        </CardHeader>
        <CardContent>
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                    <TableRow>
                        <TableHead className="w-[50px]"></TableHead>
                        <TableHead>Telefone</TableHead>
                        <TableHead>Data de Envio</TableHead>
                        <TableHead>Status</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {filteredSubmissions.length > 0 ? (
                        filteredSubmissions.map((sub) => (
                        <>
                            <TableRow key={sub.id} className="cursor-pointer" onClick={() => toggleRow(sub.id)}>
                                <TableCell>
                                    <Button variant="ghost" size="icon">
                                        {expandedRows.has(sub.id) ? <ChevronDown className="h-4 w-4"/> : <ChevronRight className="h-4 w-4"/>}
                                    </Button>
                                </TableCell>
                                <TableCell className="font-medium">{sub.phone}</TableCell>
                                <TableCell>{format(new Date(sub.client_ts), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}</TableCell>
                                <TableCell><Badge>{sub.status}</Badge></TableCell>
                            </TableRow>
                            {expandedRows.has(sub.id) && (
                                <TableRow>
                                    <TableCell colSpan={4}>
                                        <div className="p-4 bg-muted/50 rounded-md">
                                            <h4 className="font-semibold mb-4">Fotos Enviadas</h4>
                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                                {(['frente', 'lado', 'costas'] as const).map(angle => (
                                                    <div key={angle} className="space-y-2">
                                                        <p className="font-semibold capitalize text-sm">{angle}</p>
                                                        <div className="relative aspect-[3/4] rounded-md overflow-hidden border">
                                                            <Image src={sub.angles[angle]} alt={`${angle} view`} layout="fill" objectFit="cover" />
                                                            <a href={sub.angles[angle]} download target="_blank" rel="noopener noreferrer" className="absolute bottom-2 right-2">
                                                                <Button size="icon" variant="secondary">
                                                                    <Download className="h-4 w-4" />
                                                                </Button>
                                                            </a>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </>
                        ))
                    ) : (
                        <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center">
                            Nenhuma submissão encontrada.
                        </TableCell>
                        </TableRow>
                    )}
                    </TableBody>
                </Table>
            </div>
      </CardContent>
    </Card>
  );
};

export default SubmissionsTable;
