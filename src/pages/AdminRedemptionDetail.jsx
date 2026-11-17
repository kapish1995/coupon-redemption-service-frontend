
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Plus, Search, ArrowUpRight, Ticket, Users, ReceiptText, RotateCcw, Save, Pause, Play, Trash2, Eye } from "lucide-react";
import { api, unwrap, getErrorMessage } from "../api/client.js";
import { Alert, Button, DataTable, Empty, Field, Loading, PageTitle, Pagination, Status, BackLink } from "../components/Common.jsx";
import { dateInputIST, dateTime, discountLabel, money, toISOStringFromIST } from "../utils/format.js";
import { fetchAdminList, fetchCoupon, fetchCustomer, fetchAdminRedemption } from "../services/adminService.js";

function useList(path, filters) {
  const query = useQuery({
    queryKey: ["admin-list", path, filters],
    queryFn: () => fetchAdminList(path, filters),
  });
  return {
    ...(query.data || { items: [], page: 1, pageSize: 20, total: 0 }),
    loading: query.isPending,
    error: query.error ? getErrorMessage(query.error) : "",
    reload: query.refetch,
  };
}

export function AdminRedemptionDetail() {
  const {redemptionId}=useParams();const queryClient=useQueryClient();const [busy,setBusy]=useState(false);const [error,setError]=useState("");const [notice,setNotice]=useState("");
  const redemptionQuery=useQuery({queryKey:["admin-redemption",redemptionId],queryFn:()=>fetchAdminRedemption(redemptionId),enabled:Boolean(redemptionId)});
  const r=redemptionQuery.data;const loading=redemptionQuery.isPending;

  const formik=useFormik({
    initialValues:{reason:""},
    validationSchema:Yup.object({
      reason:Yup.string().min(3,"Reason must be at least 3 characters.").max(500,"Reason cannot exceed 500 characters.").required("Reason for reversal is required.")
    }),
    onSubmit:async values=>{
      if(!window.confirm("Reverse this redemption? Usage capacity will be released once. This does not issue a refund."))return;
      setBusy(true);setError("");setNotice("");
      try{const d=unwrap(await api.post(`/admin/redemptions/${redemptionId}/reverse`,{reason:values.reason}));queryClient.setQueryData(["admin-redemption",redemptionId],d.redemption);await queryClient.invalidateQueries({queryKey:["admin-list","/admin/redemptions"]});await queryClient.invalidateQueries({queryKey:["customer-redemptions"]});setNotice("Redemption reversed. Usage capacity has been released.")}
      catch(e){setError(getErrorMessage(e))}
      finally{setBusy(false)}
    }
  });

  if(loading)return <Loading/>;if(!r)return <Alert>{error||(redemptionQuery.error?getErrorMessage(redemptionQuery.error):"Redemption not found")}</Alert>;
  return <><BackLink to="/admin/redemptions"/><PageTitle eyebrow="REDEMPTION DETAIL" title={r.couponCodeSnapshot||r.couponId?.code||"Redemption"} description={`Order ${r.orderReference||"â€”"} Â· ${dateTime(r.redeemedAt)}`} action={<Status value={r.status}/>}/><Alert>{error}</Alert><Alert type="success">{notice}</Alert>
    <div className="detail-stats"><div><small>Eligible order amount</small><b>{money(r.eligibleOrderAmountPaise)}</b></div><div><small>Discount</small><b>{money(r.discountAmountPaise)}</b></div><div><small>Payable amount</small><b>{money(r.payableAmountPaise)}</b></div><div><small>Customer</small><b>{r.customerId?.name||"â€”"}</b></div></div>
    <div className="form-card narrow-form"><h2>Reversal</h2>{r.status==="Reversed"?<div className="reversal-box"><Status value="Reversed"/><p><b>Reason:</b> {r.reversal?.reason||"â€”"}</p><p><b>Reversed at:</b> {dateTime(r.reversal?.reversedAt)}</p></div>:<form onSubmit={formik.handleSubmit} noValidate>
      <Field label="Reason for reversal" hint="3â€“500 characters. Reversal is an audited, one-time action." error={formik.touched.reason&&formik.errors.reason}>
        <textarea name="reason" rows="4" minLength={3} maxLength={500} value={formik.values.reason} onChange={formik.handleChange} onBlur={formik.handleBlur} required/>
      </Field>
      <div className="form-actions"><Button type="submit" variant="danger" loading={busy}><RotateCcw size={16}/> Reverse redemption</Button></div>
    </form>}</div>
  </>;
}
