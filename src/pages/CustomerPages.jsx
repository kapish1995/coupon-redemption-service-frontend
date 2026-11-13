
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

export function CustomerRedeem() {
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const formik = useFormik({
    initialValues: {
      couponCode: "",
      orderReference: ""
    },

    validationSchema: Yup.object({
      couponCode: Yup.string()
        .min(2, "Coupon code must be at least 2 characters")
        .max(40, "Coupon code cannot exceed 40 characters")
        .required("Coupon code is required"),

      orderReference: Yup.string()
        .max(100, "Order reference cannot exceed 100 characters")
        .required("Order reference is required")
    }),

    onSubmit: async (values) => {
      setBusy(true);
      setError("");
      setResult(null);

      const payload = {
        couponCode: values.couponCode.trim().toUpperCase(),
        orderReference: values.orderReference.trim()
      };

      try {
        let response;

        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            response = await api.post("/redemptions", payload);
            break;
          } catch (err) {
            const transient = !err.response || err.response.status >= 500;

            if (!transient || attempt === 2) throw err;

            await new Promise(resolve =>
              setTimeout(
                resolve,
                250 * (2 ** attempt) + Math.floor(Math.random() * 150)
              )
            );
          }
        }

        setResult(unwrap(response));
        await queryClient.invalidateQueries({ queryKey: ["customer-redemptions"] });
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setBusy(false);
      }
    }
  });

  return <>
    <PageTitle
      eyebrow="CUSTOMER PORTAL"
      title="Redeem a coupon"
      description="Enter your coupon code and order reference to check eligibility."
    />

    <div className="redeem-layout">
      <div className="form-card redeem-card">
        <div className="card-icon">
          <BadgePercent size={22} />
        </div>

        <h2>Apply your coupon</h2>

        <p className="muted">
          The order amount and discount are calculated by the service.
          Do not enter an amount.
        </p>

        <Alert>{error}</Alert>

        <form
          id="redeem-form"
          onSubmit={formik.handleSubmit}
          noValidate
        >
          <Field
            label="Coupon code"
            error={
              formik.touched.couponCode && formik.errors.couponCode
            }
          >
            <input
              name="couponCode"
              value={formik.values.couponCode}
              onChange={e =>
                formik.setFieldValue(
                  "couponCode",
                  e.target.value.toUpperCase()
                )
              }
              onBlur={formik.handleBlur}
              placeholder="e.g. SAVE10"
              required
              minLength={2}
              maxLength={40}
            />
          </Field>

          <Field
            label="Order reference"
            error={
              formik.touched.orderReference &&
              formik.errors.orderReference
            }
          >
            <input
              name="orderReference"
              value={formik.values.orderReference}
              onChange={e =>
                formik.setFieldValue(
                  "orderReference",
                  e.target.value.trimStart()
                )
              }
              onBlur={formik.handleBlur}
              placeholder="e.g. SK-ORDER-1001"
              required
              maxLength={100}
            />
          </Field>

          <Button type="submit" block loading={busy}>
            <BadgePercent size={16} /> Check & redeem
          </Button>
        </form>

        <div className="helper-note">
          <Clock3 size={15} />
          If the response is uncertain, retry using the same coupon code
          and order reference. The service safely handles duplicate requests.
        </div>
      </div>

      <div className="redeem-aside">
        <div className="aside-icon">
          <ReceiptText size={20} />
        </div>

        <h3>How it works</h3>

        <ol>
          <li>Enter the coupon code provided to you.</li>
          <li>Enter your order reference.</li>
          <li>The service checks coupon validity and usage limits.</li>
          <li>Your result is recorded in your redemption history.</li>
        </ol>

        <p>
          Only eligible demo order references configured by the service
          can be redeemed.
        </p>
      </div>
    </div>

    {result && (
      <div className="result-card">
        <div className="result-top">
          <div>
            <div className="eyebrow">REDEMPTION CONFIRMED</div>
            <h2>Coupon applied successfully</h2>
          </div>

          <Status value={result.status} />
        </div>

        <div className="result-grid">
          <div>
            <small>Coupon</small>
            <b>{result.coupon?.code || formik.values.couponCode}</b>
          </div>

          <div>
            <small>Discount</small>
            <b>{money(result.discountAmount)}</b>
          </div>

          <div>
            <small>Payable amount</small>
            <b>{money(result.payableAmount)}</b>
          </div>

          <div>
            <small>Redemption ID</small>
            <b className="mono">{result.redemptionId}</b>
          </div>
        </div>

        <Link className="text-link" to="/customer/redemptions">
          View my redemption history <ArrowUpRight size={15} />
        </Link>
      </div>
    )}
  </>;
}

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
            render: r => <b>{r.coupon?.code || "—"}</b>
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
      description={`Order ${r.orderReference} · ${dateTime(r.redeemedAt)}`}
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
          {r.reversal.reason} · {dateTime(r.reversal.reversedAt)}
        </span>
      </div>
    )}
  </>;
}
