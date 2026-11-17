
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Link, useNavigate, useParams } from "react-router-dom";
import { BadgePercent, Clock3, ReceiptText, ArrowUpRight } from "lucide-react";
import { api, unwrap, getErrorMessage } from "../api/client.js";
import {
  Alert,
  Button,
  DataTable,
  Empty,
  Field,
  Loading,
  PageTitle,
  Pagination,
  Status,
  BackLink
} from "../components/Common.jsx";
import { dateTime, money } from "../utils/format.js";
import { fetchCustomerRedemptions, fetchCustomerRedemption } from "../services/customerService.js";

export function CustomerHistory() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const historyQuery = useQuery({
    queryKey: ["customer-redemptions", { page, pageSize: 20, status: status || undefined }],
    queryFn: () => fetchCustomerRedemptions({ page, pageSize: 20, status: status || undefined }),
  });
  const data = historyQuery.data || { items: [], page: 1, pageSize: 20, total: 0 };
  const loading = historyQuery.isPending;
  const error = historyQuery.error ? getErrorMessage(historyQuery.error) : "";

  return <>
    <PageTitle
      eyebrow="YOUR ACCOUNT"
      title="My redemptions"
      description="A private history of your coupon redemptions."
    />

    <div className="filter-bar">
      <select
        value={status}
        onChange={e => {
          setStatus(e.target.value);
          setPage(1);
        }}
      >
        <option value="">All statuses</option>
        <option>Successful</option>
        <option>Reversed</option>
      </select>
    </div>

    {error && <Alert>{error}</Alert>}

    {loading ? <Loading /> : <>
      <DataTable
        rows={data.items}
        columns={[
          {
            key: "coupon",
            label: "Coupon",
            render: r => <b>{r.coupon?.code || "â€”"}</b>
          },
          {
            key: "orderReference",
            label: "Order reference"
          },
          {
            key: "discountAmount",
            label: "Discount",
            render: r => money(r.discountAmount)
          },
          {
            key: "payableAmount",
            label: "Payable",
            render: r => money(r.payableAmount)
          },
          {
            key: "status",
            label: "Status",
            render: r => <Status value={r.status} />
          },
          {
            key: "redeemedAt",
            label: "Date",
            render: r => dateTime(r.redeemedAt)
          },
          {
            key: "open",
            label: "",
            render: r => (
              <Link
                className="icon-btn"
                to={`/customer/redemptions/${r.redemptionId}`}
              >
                <ArrowUpRight size={16} />
              </Link>
            )
          }
        ]}
      />

      <Pagination
        page={page}
        pageSize={data.pageSize || 20}
        total={data.total}
        onPage={setPage}
      />
    </>}
  </>;
}

