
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

import CouponForm from "./CouponForm.jsx";
export function CouponDetail() {
  const {couponId}=useParams(); const queryClient=useQueryClient(); const [busy,setBusy]=useState(false); const [error,setError]=useState(""); const [notice,setNotice]=useState("");
  const couponQuery=useQuery({queryKey:["admin-coupon",couponId],queryFn:()=>fetchCoupon(couponId),enabled:Boolean(couponId)});
  const coupon=couponQuery.data; const loading=couponQuery.isPending;
  if(couponQuery.error && !error) { /* query error is rendered below */ }
  const action=async(kind)=>{if(kind==="delete"&&!window.confirm("Mark this coupon as Deleted? The history will be retained."))return;setBusy(true);setError("");setNotice("");try{if(kind==="pause")await api.post(`/admin/coupons/${couponId}/pause`);if(kind==="resume")await api.post(`/admin/coupons/${couponId}/resume`);if(kind==="delete")await api.delete(`/admin/coupons/${couponId}`);setNotice("Coupon updated successfully.");await queryClient.invalidateQueries({queryKey:["admin-coupon",couponId]});await queryClient.invalidateQueries({queryKey:["admin-list","/admin/coupons"]});}catch(e){setError(getErrorMessage(e))}finally{setBusy(false)}};
  const save=async f=>{setBusy(true);setError("");setNotice("");try{const payload = {
        code: f.code,
        description: f.description,
        discountType: f.discountType,
        discountValue: f.discountValue,
        validFrom: toISOStringFromIST(f.validFrom),
        validUntil: toISOStringFromIST(f.validUntil),
        totalUsageLimit: Number(f.totalUsageLimit),
        perCustomerUsageLimit: Number(f.perCustomerUsageLimit),
      };const d=unwrap(await api.patch(`/admin/coupons/${couponId}`,payload));queryClient.setQueryData(["admin-coupon",couponId],d.coupon);await queryClient.invalidateQueries({queryKey:["admin-list","/admin/coupons"]});setNotice("Coupon changes saved.")}catch(e){setError(getErrorMessage(e))}finally{setBusy(false)}};
  if(loading)return <Loading/>;if((error||couponQuery.error)&&!coupon)return <Alert>{error||getErrorMessage(couponQuery.error)}</Alert>;if(!coupon)return <Empty title="Coupon not found"/>;
  const initial={id:coupon.id,activeRedemptionCount:coupon.activeRedemptionCount,code:coupon.code,discountType:coupon.discountType,discountValue:coupon.discountValue,validFrom:dateInputIST(coupon.validFrom),validUntil:dateInputIST(coupon.validUntil),totalUsageLimit:coupon.totalUsageLimit,perCustomerUsageLimit:coupon.perCustomerUsageLimit,description:coupon.description||""};
  return <><BackLink to="/admin/coupons"/><PageTitle eyebrow="COUPON DETAILS" title={coupon.code} description="Review lifecycle, usage and permitted configuration." action={<Status value={coupon.status}/>}/>
    <Alert type="success">{notice}</Alert><div className="detail-stats"><div><small>Discount</small><b>{discountLabel(coupon.discountType,coupon.discountValue)}</b></div><div><small>Active redemptions</small><b>{coupon.activeRedemptionCount} / {coupon.totalUsageLimit}</b></div><div><small>Per-customer limit</small><b>{coupon.perCustomerUsageLimit}</b></div><div><small>Valid until</small><b>{dateTime(coupon.validUntil)}</b></div></div>
    <div className="section-heading"><div><h2>Editable settings</h2><p>Coupon code, discount type, discount value and valid-from date can be edited only before the first active successful redemption.</p></div></div>
    <CouponForm key={coupon.updatedAt||coupon.id} initial={initial} onSubmit={save} busy={busy} error={error} submitLabel="Save changes"/>
    <div className="danger-zone"><div><b>Coupon lifecycle</b><p>Lifecycle actions are recorded by the backend. Deleted coupons are retained and cannot be restored.</p></div><div className="action-row">{coupon.status==="Active"&&<Button variant="secondary" disabled={busy} onClick={()=>action("pause")}><Pause size={15}/> Pause</Button>}{coupon.status==="Paused"&&<Button variant="secondary" disabled={busy} onClick={()=>action("resume")}><Play size={15}/> Resume</Button>}{coupon.status!=="Deleted"&&<Button variant="danger" disabled={busy} onClick={()=>action("delete")}><Trash2 size={15}/> Delete</Button>}</div></div>
  </>;
}

