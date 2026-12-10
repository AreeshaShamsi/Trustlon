'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { AgGridReact } from 'ag-grid-react';
import {
  AllCommunityModule,
  ModuleRegistry,
  themeQuartz,
  type ColDef,
  type ICellRendererParams,
  type SelectionChangedEvent,
} from 'ag-grid-community';
import type { ReactNode } from 'react';

ModuleRegistry.registerModules([AllCommunityModule]);

export interface DataTableColumn<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Value used by AG Grid for sorting and filtering when the rendered cell is not primitive. */
  sortValue?: (row: T) => string | number | boolean | null | undefined;
  primary?: boolean;
  hideOnMobile?: boolean;
  align?: 'start' | 'end';
  sortable?: boolean;
  filterable?: boolean;
  visible?: boolean;
  width?: number;
  minWidth?: number;
  flex?: number;
}

export interface DataTableProps<T> {
  columns: Array<DataTableColumn<T>>;
  rows: T[];
  rowKey: (row: T) => string;
  rowHref?: (row: T) => string;
  empty?: ReactNode;
  caption: string;
  loading?: boolean;
  pagination?: boolean;
  pageSize?: number;
  selection?: 'single' | 'multiple';
  onSelectionChange?: (rows: T[]) => void;
  className?: string;
}

const gridTheme = themeQuartz.withParams({
  backgroundColor: 'var(--color-surface, #ffffff)',
  foregroundColor: 'var(--color-text, #1a1b2e)',
  borderColor: 'var(--color-border, #e6e3de)',
  headerBackgroundColor: 'var(--color-bg, #f8f7f5)',
  headerTextColor: 'var(--color-muted, #5f5b58)',
  rowHoverColor: 'var(--color-primary-soft, #f3f4fa)',
  selectedRowBackgroundColor: 'color-mix(in srgb, var(--color-primary, #283878) 10%, white)',
  accentColor: 'var(--color-primary, #283878)',
  fontFamily: 'var(--font-body, "Segoe UI", sans-serif)',
  fontSize: 14,
  headerFontSize: 12,
  borderRadius: 12,
  spacing: 8,
});

function primitiveValue(value: ReactNode): string | number | boolean | null {
  return typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'
    ? value
    : null;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  rowHref,
  empty,
  caption,
  loading = false,
  pagination = false,
  pageSize = 25,
  selection,
  onSelectionChange,
  className,
}: DataTableProps<T>) {
  const columnDefs = useMemo<ColDef<T>[]>(
    () =>
      columns.map((column) => ({
        colId: column.key,
        headerName: column.header,
        sortable: column.sortable ?? true,
        filter: column.filterable ?? false,
        hide: column.visible === false,
        resizable: true,
        width: column.width,
        minWidth: column.minWidth ?? 120,
        flex: column.flex ?? (column.width ? undefined : 1),
        cellClass: column.align === 'end' ? 'trustlon-data-grid__cell--end' : undefined,
        valueGetter: (params) => {
          const row = params.data;
          if (!row) return null;
          return column.sortValue?.(row) ?? primitiveValue(column.cell(row));
        },
        cellRenderer: (params: ICellRendererParams<T>) => {
          const row = params.data;
          if (!row) return null;
          const content = column.cell(row);
          if (column.primary && rowHref) {
            return <Link href={rowHref(row)} className="trustlon-data-grid__primary-link">{content}</Link>;
          }
          return content;
        },
      })),
    [columns, rowHref],
  );

  const handleSelectionChanged = (event: SelectionChangedEvent<T>) => {
    if (onSelectionChange) onSelectionChange(event.api.getSelectedRows());
  };

  if (loading) {
    return (
      <div className={`trustlon-data-grid trustlon-data-grid--loading ${className ?? ''}`} role="status">
        Loading {caption.toLowerCase()}…
      </div>
    );
  }

  if (rows.length === 0) {
    return <>{empty ?? <div className="trustlon-data-grid__empty">No {caption.toLowerCase()} found.</div>}</>;
  }

  return (
    <div className={`trustlon-data-grid ${className ?? ''}`} role="region" aria-label={caption}>
      <AgGridReact<T>
        theme={gridTheme}
        rowData={rows}
        columnDefs={columnDefs}
        getRowId={(params) => rowKey(params.data)}
        domLayout="autoHeight"
        pagination={pagination}
        paginationPageSize={pageSize}
        paginationPageSizeSelector={[10, 25, 50, 100]}
        rowSelection={selection ? { mode: selection === 'multiple' ? 'multiRow' : 'singleRow' } : undefined}
        onSelectionChanged={handleSelectionChanged}
        suppressCellFocus
        animateRows={false}
      />
    </div>
  );
}

export type { DataTableColumn as Column };
