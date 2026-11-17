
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

export function CustomerRedemptionDetail() {
  const { redemptionId } = useParams();
  const redemptionQuery = useQuery({
    queryKey: ["customer-redemption", redemptionId],
    queryFn: () => fetchCustomerRedemption(redemptionId),
    enabled: Boolean(redemptionId),
  });
  const r = redemptionQuery.data;
  const loading = redemptionQuery.isPending;
  const error = redemptionQuery.error ? getErrorMessage(redemptionQuery.error) : "";

  if (loading) return <Loading />;

  if (error) return <>
    <BackLink to="/customer/redemptions" />
    <Alert>{error}</Alert>
  </>;

  if (!r) return <Empty title="Redemption not found" />;

  return <>
    <BackLink to="/customer/redemptions" />

    <PageTitle
      eyebrow="YOUR REDEMPTION"
      title={r.coupon?.code || "Redemption detail"}
      description={`Order ${r.orderReference} Â· ${dateTime(r.redeemedAt)}`}
      action={<Status value={r.status} />}
    />

    <div className="detail-stats">
      <div>
        <small>Discount</small>
        <b>{money(r.discountAmount)}</b>
      </div>

      <div>
        <small>Payable amount</small>
        <b>{money(r.payableAmount)}</b>
      </div>

      <div>
        <small>Order reference</small>
        <b>{r.orderReference}</b>
      </div>

      <div>
        <small>Redemption ID</small>
        <b className="mono">{r.redemptionId}</b>
      </div>
    </div>

    {r.reversal && (
      <div className="info-strip">
        <b>Reversal details</b>
        <span>
          {r.reversal.reason} Â· {dateTime(r.reversal.reversedAt)}
        </span>
      </div>
    )}
  </>;
}
