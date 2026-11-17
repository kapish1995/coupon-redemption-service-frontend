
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

