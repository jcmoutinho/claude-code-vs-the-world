"use client";

import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, MoreHorizontal, Plus } from "lucide-react";
import {
  useDeleteServiceType,
  useServiceTypes,
  type ServiceType,
} from "@/hooks/use-service-types";
import { ServiceTypeForm } from "@/components/forms/service-type-form";
import { DataTable } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

export default function ServiceTypesPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedServiceType, setSelectedServiceType] = useState<ServiceType | null>(null);

  const { data: serviceTypes = [], isLoading } = useServiceTypes();
  const deleteServiceType = useDeleteServiceType();

  function handleNew() {
    setSelectedServiceType(null);
    setDialogOpen(true);
  }

  function handleEdit(serviceType: ServiceType) {
    setSelectedServiceType(serviceType);
    setDialogOpen(true);
  }

  async function handleDelete(serviceType: ServiceType) {
    try {
      await deleteServiceType.mutateAsync(serviceType.id);
      toast.success("Servico excluido com sucesso");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao excluir servico");
    }
  }

  const columns: ColumnDef<ServiceType>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Servico
          <ArrowUpDown className="ml-1 h-3 w-3" />
        </Button>
      ),
      cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
    },
    {
      accessorKey: "basePrice",
      header: "Preco Base",
      cell: ({ row }) => `R$ ${row.original.basePrice.toFixed(2)}`,
    },
    {
      accessorKey: "estimatedMinutes",
      header: "Tempo",
      cell: ({ row }) => `${row.original.estimatedMinutes} min`,
    },
    {
      accessorKey: "isActive",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant={row.original.isActive ? "default" : "secondary"}>
          {row.original.isActive ? "Ativo" : "Inativo"}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
            <MoreHorizontal className="h-4 w-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => handleEdit(row.original)}>
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleDelete(row.original)}
              className="text-destructive"
            >
              Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Catalogo de Servicos</h1>
          <p className="text-muted-foreground">
            Gerencie os servicos disponiveis para orcamentos e ordens de servico.
          </p>
        </div>
        <Button onClick={handleNew}>
          <Plus className="mr-1 h-4 w-4" />
          Novo Servico
        </Button>
      </div>

      {isLoading ? (
        <div className="flex h-48 items-center justify-center text-muted-foreground">
          Carregando...
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={serviceTypes}
          searchKey="name"
          searchPlaceholder="Buscar servico..."
        />
      )}

      <ServiceTypeForm
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        serviceType={selectedServiceType}
      />
    </div>
  );
}
