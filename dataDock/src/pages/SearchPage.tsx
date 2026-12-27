import { useCallback, useEffect, useMemo, useState, useRef } from "react";

// import axios from "axios";

import { AgGridReact } from "ag-grid-react";

import type { ColDef } from "ag-grid-community";

import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";

import "ag-grid-community/styles/ag-theme-quartz.css";

import api from "../services/api";

// import * as XLSX from "xlsx";
import type { GridApi } from "ag-grid-community";
// import { ZipWriter, BlobWriter, Uint8ArrayReader } from "@zip.js/zip.js";

import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";
import { exportRecordsToExcel, getTimestamp } from "../utils/excelExport";
import { FaTrash } from "react-icons/fa";

ModuleRegistry.registerModules([AllCommunityModule]);

type RecordRow = {
  id: number;

  entryDate: string;

  name: string;

  codeName: string;

  phone1: string;

  phone2: string;

  officePhone1: string;

  officePhone2: string;

  bhawMD: string;

  bhawKRM: string;

  creditLimit: number;

  referenceNumber: string;

  referenceName: string;

  remark: string;

  state?: {
    name: string;
  };

  city?: {
    name: string;
  };

  pincode?: {
    pinCode: string;
  };

  // bazar?: {
  //   name: string;
  // };
  bazarId?: string;

  createdBy?: {
    userName: string;
  };

  //adding option for pending, recoved and status for customer
  pendingAmount: number;
  receivedAmount: number;
  outstandingAmount: number;
  recoveryRemark: string;
  status: "ACTIVE" | "INACTIVE" | "RESTRICTED";
  byWhom: string;
  codeNum: string;
};

const SearchPage = () => {
  const [rowData, setRowData] = useState<RecordRow[]>([]);
  // for loading All or Defaulter list
  const { mode } = useParams();
  const isForActiveMode = mode === "true";
  const isForContactList = mode === "contact";

  const [loading, setLoading] = useState(false);

  const [searchText, setSearchText] = useState("");

  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedRows, setSelectedRows] = useState<RecordRow[]>([]);
  const longPressTimer = useRef<number | null>(null);

  const handleLongPress = (params: any) => {
    setSelectionMode(true);
    params.node.setSelected(true);
  };

  const onCellMouseDown = (params: any) => {
    longPressTimer.current = window.setTimeout(() => {
      handleLongPress(params);
    }, 500); // 500ms long press
  };

  const clearLongPress = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const onSelectionChanged = () => {
    const rows = (gridRef.current?.api.getSelectedRows() ?? []) as RecordRow[];

    setSelectedRows(rows);
  };

  // get records or fetch records
  const fetchRecords = useCallback(async () => {
    try {
      setLoading(true);

      // const response = await axios.get("http://localhost:5000/api/records");
      // console.log(`fetchRecords url: ${mode}`);
      const response = await api.get(`api/records?mode=${mode}`);

      // // console.log("Response data:", JSON.stringify(response.data, null, 2));
      setRowData(response.data || []);
    } catch (error) {
      console.error(error);
      console.error("Full error:", JSON.stringify(error, null, 2));

      // alert("Failed to fetch records");
      toast.error("Failed to fetch records");
    } finally {
      setLoading(false);
    }
  }, [mode]);

  //delete records
  const deleteRecord = async (id: number) => {
    try {
      const confirmed = window.confirm(
        "Are you sure you want to delete this record?",
      );

      if (!confirmed) {
        return;
      }

      await api.delete(`api/records/${id}`);

      setRowData((prev) => prev.filter((record) => record.id !== id));

      toast.success("Record deleted successfully");
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete record");
    }
  };

  const deleteMultipleRecord = async (ids: number | number[]) => {
    try {
      const recordIds = Array.isArray(ids) ? ids : [ids];

      const confirmed = window.confirm(
        recordIds.length === 1
          ? "Are you sure you want to delete this record?"
          : `Are you sure you want to delete ${recordIds.length} records?`,
      );

      if (!confirmed) {
        return;
      }

      if (recordIds.length === 1) {
        // Existing API
        await api.delete(`api/records/${recordIds[0]}`);
      } else {
        console.log("Deleting ids:", ids);
        // Bulk delete API
        await api.delete("api/records", {
          data: {
            ids: recordIds,
          },
        });
      }

      toast.success(
        recordIds.length === 1
          ? "Record deleted successfully"
          : `${recordIds.length} records deleted successfully`,
      );
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete record(s)");
    }
  };

  const navigate = useNavigate();

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  useEffect(() => {
    searchInputRef.current?.focus();
    searchInputRef.current?.select();
  }, []);

  const columnDefs = useMemo<ColDef[]>(
    () => [
      {
        field: "id",
        headerName: "ID",
        width: 30,
        pinned: "left",
        hide: true,
      },

      {
        field: "entryDate",
        headerName: "Date",
        filter: "agDateColumnFilter",
        minWidth: 155,
        valueFormatter: (params) => {
          if (!params.value) return "";

          const date = new Date(params.value);

          return date.toLocaleDateString("en-UK", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          });
        },
      },

      {
        field: "name",
        headerName: "NAME",
        minWidth: 220,
        cellClass: "uppercase-cell",
      },
      {
        field: "codeNum",
        headerName: "CODE",
        minWidth: 100,
      },

      {
        field: "codeName",
        headerName: "CODE NAME",
        minWidth: 100,
        cellClass: "uppercase-cell",
      },

      {
        field: "State",
        headerName: "STATE",
        minWidth: 160,
        valueGetter: (params) => params.data?.state?.name || "",
        cellClass: "uppercase-cell",
      },

      {
        field: "CITY",
        headerName: "City",
        minWidth: 160,
        valueGetter: (params) => params.data?.city?.name || "",
        cellClass: "uppercase-cell",
      },

      {
        field: "Pincode",
        headerName: "PINCODE",
        minWidth: 140,
        valueGetter: (params) => params.data?.pincode?.pinCode || "",
      },

      {
        field: "Bazar",
        headerName: "BAZAR",
        minWidth: 160,
        valueGetter: (params) => params.data?.bazarId || "",
      },

      {
        field: "phone1",
        headerName: "PHONE 1",
        minWidth: 160,
      },

      {
        field: "phone2",
        headerName: "PHONE 2",
        minWidth: 160,
      },

      {
        field: "officePhone1",
        headerName: "OFF PHONE 1",
        minWidth: 180,
      },

      {
        field: "officePhone2",
        headerName: "OFF PHONE 2",
        minWidth: 180,
      },

      {
        field: "bhawMD",
        headerName: "BHAV MD",
        minWidth: 140,
      },

      {
        field: "bhawKRM",
        headerName: "BHAV KRM",
        minWidth: 140,
      },

      {
        field: "creditLimit",
        headerName: "LIMIT",
        minWidth: 140,
      },

      {
        field: "referenceNumber",
        headerName: "REFERANCE NO",
        minWidth: 100,
      },

      {
        field: "referenceName",
        headerName: "REFERENCE NAME",
        minWidth: 100,
        cellClass: "uppercase-cell",
      },
      {
        field: "byWhom",
        headerName: "BY WHOM",
        minWidth: 100,
        cellClass: "uppercase-cell",
      },

      {
        field: "remark",
        headerName: "REMARK",
        flex: 1,
        minWidth: 250,
        cellClass: "uppercase-cell",
      },

      {
        field: "pendingAmount",
        headerName: "PENDING AMT",
        minWidth: 150,
      },
      {
        field: "receivedAmount",
        headerName: "RECEIVED AMT",
        minWidth: 150,
      },
      {
        field: "outstandingAmount",
        headerName: "OUTSTANDING AMT",
        minWidth: 150,
      },

      {
        headerName: "Status",
        field: "status",
        cellClassRules: {
          "status-active": (params) => params.value?.toUpperCase() === "ACTIVE",

          "status-inactive": (params) =>
            params.value?.toUpperCase() === "INACTIVE",

          "status-restricted": (params) =>
            params.value?.toUpperCase() === "RESTRICTED",
        },
        width: 150,
      },

      {
        field: "recoveryRemark",
        headerName: "Recovery Notes",
        flex: 1,
        minWidth: 200,
        cellClass: "uppercase-cell",
      },

      {
        field: "isActive",
        headerName: "CUST STATUS",
        minWidth: 140,

        cellStyle: {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        },

        headerClass: "ag-center-header",

        cellRenderer: (params: { value: boolean }) => (
          <span
            style={{
              color: params.value ? "#16A34A" : "#DC2626",
              fontWeight: "bold",
            }}
          >
            {params.value ? "✓" : "✗"}
          </span>
        ),
      },
      {
        headerName: "Created By",
        minWidth: 180,
        valueGetter: (params) => params.data?.createdBy?.fullName || "",
      },
      {
        headerName: "Actions",
        width: 100,
        sortable: false,
        filter: false,
        cellRenderer: (params: any) => (
          <div className="flex justify-center gap-2">
            {/* <FaEdit
              className="cursor-pointer text-blue-600"
              onClick={() => navigate(`/edit/${params.data.id}`)}
            /> */}
            <FaTrash
              className="cursor-pointer text-gray-500 hover:text-red-600"
              onClick={() => deleteRecord(params.data.id)}
            />
          </div>
        ),
      },
    ],
    [],
  );

  const defaulterColumnDefs = useMemo<ColDef[]>(
    () => [
      {
        field: "id",
        headerName: "ID",
        width: 30,
        pinned: "left",
        hide: true,
      },

      {
        field: "entryDate",
        headerName: "Date",
        filter: "agDateColumnFilter",
        minWidth: 155,
        valueFormatter: (params) => {
          if (!params.value) return "";

          const date = new Date(params.value);

          return date.toLocaleDateString("en-UK", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          });
        },
      },

      {
        field: "name",
        headerName: "NAME",
        minWidth: 220,
        cellClass: "uppercase-cell",
      },

      // {
      //   field: "codeName",
      //   headerName: "CODE NAME",
      //   minWidth: 100,
      //   cellClass: "uppercase-cell",
      // },

      //  {
      //    field: "State",
      //    headerName: "STATE",
      //    minWidth: 160,
      //    valueGetter: (params) => params.data?.state?.name || "",
      //  },

      //  {
      //    field: "CITY",
      //    headerName: "City",
      //    minWidth: 160,
      //    valueGetter: (params) => params.data?.city?.name || "",
      //  },

      //  {
      //    field: "Pincode",
      //    headerName: "PINCODE",
      //    minWidth: 140,
      //    valueGetter: (params) => params.data?.pincode?.pinCode || "",
      //  },

      //  {
      //    field: "Bazar",
      //    headerName: "BAZAR",
      //    minWidth: 160,
      //    valueGetter: (params) => params.data?.bazarId || "",
      //  },

      // {
      //   field: "phone1",
      //   headerName: "PHONE 1",
      //   minWidth: 160,
      // },

      // {
      //   field: "phone2",
      //   headerName: "PHONE 2",
      //   minWidth: 160,
      // },

      // {
      //   field: "officePhone1",
      //   headerName: "OFF PHONE 1",
      //   minWidth: 180,
      // },

      // {
      //   field: "officePhone2",
      //   headerName: "OFF PHONE 2",
      //   minWidth: 180,
      // },

      //  {
      //    field: "bhawMD",
      //    headerName: "BHAV MD",
      //    minWidth: 140,
      //  },

      //  {
      //    field: "bhawKRM",
      //    headerName: "BHAV KRM",
      //    minWidth: 140,
      //  },

      //  {
      //    field: "creditLimit",
      //    headerName: "LIMIT",
      //    minWidth: 140,
      //  },

      //  {
      //    field: "referenceNumber",
      //    headerName: "REFERANCE NO",
      //    minWidth: 100,
      //  },

      //  {
      //    field: "referenceName",
      //    headerName: "REFERENCE NAME",
      //    minWidth: 100,
      //  },

      {
        field: "pendingAmount",
        headerName: "PENDING AMT",
        minWidth: 150,
      },
      {
        field: "receivedAmount",
        headerName: "RECEIVED AMT",
        minWidth: 150,
      },
      {
        field: "outstandingAmount",
        headerName: "OUTSTANDING AMT",
        minWidth: 150,
      },
      // updated column index as asked for defaulter
      {
        field: "phone1",
        headerName: "PHONE 1",
        minWidth: 160,
      },

      {
        field: "phone2",
        headerName: "PHONE 2",
        minWidth: 160,
      },

      // {
      //   headerName: "Status",
      //   field: "status",
      //   cellClassRules: {
      //     "status-active": (params) => params.value?.toUpperCase() === "ACTIVE",

      //     "status-inactive": (params) =>
      //       params.value?.toUpperCase() === "INACTIVE",

      //     "status-restricted": (params) =>
      //       params.value?.toUpperCase() === "RESTRICTED",
      //   },
      //   width: 150,
      // },

      // {
      //   field: "remark",
      //   headerName: "REMARK",
      //   flex: 1,
      //   minWidth: 250,
      //   cellClass: "uppercase-cell",
      // },

      {
        field: "recoveryRemark",
        headerName: "Recovery Notes",
        flex: 1,
        minWidth: 200,
        cellClass: "uppercase-cell",
      },

      {
        field: "isActive",
        headerName: "CUST STATUS",
        minWidth: 140,

        cellStyle: {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        },

        headerClass: "ag-center-header",

        cellRenderer: (params: { value: boolean }) => (
          <span
            style={{
              color: params.value ? "#16A34A" : "#DC2626",
              fontWeight: "bold",
            }}
          >
            {params.value ? "✓" : "✗"}
          </span>
        ),
      },
      {
        headerName: "Created By",
        minWidth: 180,
        valueGetter: (params) => params.data?.createdBy?.fullName || "",
      },
    ],
    [],
  );

  const defaultColDef = useMemo<ColDef>(
    () => ({
      sortable: true,

      filter: true,

      floatingFilter: true,

      resizable: true,

      minWidth: 120,

      flex: 1,

      wrapHeaderText: true,
      autoHeaderHeight: true,
    }),
    [],
  );

  //coldef for contact list
  const contactColumnDefs = useMemo<ColDef[]>(
    () => [
      {
        field: "id",
        headerName: "ID",
        width: 30,
        pinned: "left",
        hide: true,
      },

      {
        field: "entryDate",
        headerName: "Date",
        filter: "agDateColumnFilter",
        minWidth: 155,
        valueFormatter: (params) => {
          if (!params.value) return "";

          const date = new Date(params.value);

          return date.toLocaleDateString("en-UK", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          });
        },
      },

      {
        field: "name",
        headerName: "NAME",
        minWidth: 220,
        cellClass: "uppercase-cell",
      },
      // {
      //   field: "codeNum",
      //   headerName: "CODE",
      //   minWidth: 100,
      // },

      // {
      //   field: "codeName",
      //   headerName: "CODE NAME",
      //   minWidth: 100,
      //   cellClass: "uppercase-cell",
      // },

       {
        field: "phone1",
        headerName: "PHONE 1",
        minWidth: 160,
      },

      {
        field: "phone2",
        headerName: "PHONE 2",
        minWidth: 160,
      },

      {
        field: "State",
        headerName: "STATE",
        minWidth: 160,
        valueGetter: (params) => params.data?.state?.name || "",
        cellClass: "uppercase-cell",
      },

      {
        field: "CITY",
        headerName: "City",
        minWidth: 160,
        valueGetter: (params) => params.data?.city?.name || "",
        cellClass: "uppercase-cell",
      },

      {
        field: "Pincode",
        headerName: "PINCODE",
        minWidth: 140,
        valueGetter: (params) => params.data?.pincode?.pinCode || "",
      },

      // {
      //   field: "Bazar",
      //   headerName: "BAZAR",
      //   minWidth: 160,
      //   valueGetter: (params) => params.data?.bazarId || "",
      // },

      {
        field: "remark",
        headerName: "REMARK",
        flex: 1,
        minWidth: 250,
        cellClass: "uppercase-cell",
      },

      // for contact list hiding this field for now
      // {
      //   headerName: "Status",
      //   field: "status",
      //   cellClassRules: {
      //     "status-active": (params) => params.value?.toUpperCase() === "ACTIVE",

      //     "status-inactive": (params) =>
      //       params.value?.toUpperCase() === "INACTIVE",

      //     "status-restricted": (params) =>
      //       params.value?.toUpperCase() === "RESTRICTED",
      //   },
      //   width: 150,
      // },

      // {
      //   field: "recoveryRemark",
      //   headerName: "Recovery Notes",
      //   flex: 1,
      //   minWidth: 200,
      //   cellClass: "uppercase-cell",
      // },

      // {
      //   field: "isActive",
      //   headerName: "CUST STATUS",
      //   minWidth: 140,

      //   cellStyle: {
      //     display: "flex",
      //     alignItems: "center",
      //     justifyContent: "center",
      //   },

      //   headerClass: "ag-center-header",

      //   cellRenderer: (params: { value: boolean }) => (
      //     <span
      //       style={{
      //         color: params.value ? "#16A34A" : "#DC2626",
      //         fontWeight: "bold",
      //       }}
      //     >
      //       {params.value ? "✓" : "✗"}
      //     </span>
      //   ),
      // },
      {
        headerName: "Created By",
        minWidth: 180,
        valueGetter: (params) => params.data?.createdBy?.fullName || "",
      },
      {
        headerName: "Actions",
        width: 100,
        sortable: false,
        filter: false,
        cellRenderer: (params: any) => (
          <div className="flex justify-center gap-2">
            {/* <FaEdit
              className="cursor-pointer text-blue-600"
              onClick={() => navigate(`/edit/${params.data.id}`)}
            /> */}
            <FaTrash
              className="cursor-pointer text-gray-500 hover:text-red-600"
              onClick={() => deleteRecord(params.data.id)}
            />
          </div>
        ),
      },
    ],
    [],
  );

  // for data export
  const gridApiRef = useRef<GridApi | null>(null);
  const [hasFilters, setHasFilters] = useState(false);
  const gridRef = useRef<AgGridReact>(null);
  const onFilterChanged = () => {
    setHasFilters(gridRef.current?.api?.isAnyFilterPresent() ?? false);
  };
  const canExportVisible = !!searchText.trim() || hasFilters;
  const searchInputRef = useRef<HTMLInputElement>(null);

  // will export all records in customer table
  const exportAllRecords = async () => {
    // exportRowsToExcel(
    //   rowData,
    //   `DataDock_All_Records_${new Date().toISOString().split("T")[0]}.xlsx`,
    // );

    const today = getTimestamp();
    await exportRecordsToExcel(
      rowData,
      `DataDock_All_Records_${isForActiveMode ? "defaulter" : ""}_${today}.xlsx`,
      passwordProtect,
      isForActiveMode,
    );
  };

  // will export records in grid only
  const exportVisibleRecords = async () => {
    const visibleRows: RecordRow[] = [];

    gridApiRef.current?.forEachNodeAfterFilterAndSort((node) => {
      visibleRows.push(node.data);
    });

    const today = getTimestamp();
    await exportRecordsToExcel(
      visibleRows,
      `DataDock_Filtered_Records_${isForActiveMode ? "defaulter" : ""}_${today}.xlsx`,
      passwordProtect,
      isForActiveMode,
    );
  };
  // password protection
  const [passwordProtect, setPasswordProtect] = useState(false);

  const deleteRows = async () => {
    console.log(`====selected record lenght is: ${selectedRows.length}`);
    if (selectedRows.length === 0) return;

    const ids = selectedRows.map((x) => Number(x.id));

    try {
      await deleteMultipleRecord(ids);

      setSelectionMode(false);
      setSelectedRows([]);
      gridRef.current?.api.deselectAll();
      //reload records
      await fetchRecords();
    } catch (error) {
      toast.error("Failed to delete selected records");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="rounded-xl bg-white p-6 shadow-lg">
        <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <h1 className="text-3xl text-blue-600 font-bold">
            {isForActiveMode ? "Search Customer" : "Defaulter List"}
          </h1>

          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search records..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="w-full rounded-lg border border-gray-300 p-3 md:w-80"
          />
          <div className="flex gap-3">
            {/* this one is for export all records */}
            {/* <button
            onClick={exportToExcel}
            className="rounded-lg bg-green-600 px-4 py-3 text-white hover:bg-green-700"
          >
            Export Excel
          </button> */}
            {/* added option to either export all records or selected one in grid only */}
            <button
              onClick={exportAllRecords}
              className="rounded-lg bg-green-600 px-4 py-3 text-white hover:bg-green-700"
            >
              Export All
            </button>

            <button
              onClick={exportVisibleRecords}
              disabled={!canExportVisible}
              className={`rounded-lg px-4 py-3 text-white ${
                canExportVisible
                  ? "bg-blue-600 hover:bg-blue-700"
                  : "bg-gray-400 cursor-not-allowed"
              }`}
            >
              Export Visible
            </button>

            <label className="ml-2 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={passwordProtect}
                onChange={(e) => setPasswordProtect(e.target.checked)}
              />
              Protected
            </label>
            <button
              className="rounded-lg bg-red-600 px-4 py-3 text-white hover:bg-green-700"
              hidden={!selectionMode}
              onClick={deleteRows}
            >
              Delete {selectedRows.length > 1 && `(${selectedRows.length})`}
            </button>
          </div>
        </div>

        <div
          className="ag-theme-quartz border-2 border-slate-500 rounded-lg overflow-hidden shadow-sm"
          style={{
            height: "75vh",
            width: "100%",
          }}
        >
          <AgGridReact
            ref={gridRef}
            rowData={rowData}
            columnDefs={isForActiveMode ? columnDefs : isForContactList ? contactColumnDefs : defaulterColumnDefs}
            defaultColDef={defaultColDef}
            loading={loading}
            pagination={true}
            paginationPageSize={50}
            paginationPageSizeSelector={[50, 100, 150]}
            quickFilterText={searchText}
            animateRows={true}
            // rowSelection={rowSelection}
            getRowId={(params) => String(params.data.id)}
            domLayout="normal"
            rowBuffer={10}
            onGridReady={(params) => {
              gridApiRef.current = params.api;
            }}
            onRowDoubleClicked={(event) => {
              if (isForActiveMode && isForContactList) {
                navigate(`/edit/${event.data.id}`);
              } else if (isForContactList) {
                navigate(`/edit/${event.data.id}/contact`);
              } else {
                navigate(`/edit/${event.data.id}/defaulter`);
              }
            }}
            onFilterChanged={onFilterChanged}
            rowSelection={{
              mode: "multiRow",
              checkboxes: selectionMode,
              headerCheckbox: selectionMode,
              enableClickSelection: selectionMode,
            }}
            onCellMouseDown={onCellMouseDown}
            onCellMouseOut={clearLongPress}
            onCellMouseOver={clearLongPress}
            onSelectionChanged={onSelectionChanged}
          />
        </div>
      </div>
    </div>
  );
};

export default SearchPage;
